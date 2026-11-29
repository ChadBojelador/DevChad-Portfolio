"""Rate limits that still hold on serverless hosting.

On Vercel every function instance has its own memory and is recycled often,
so a limit kept in memory resets constantly and is not shared between
instances. When Upstash Redis is configured (UPSTASH_REDIS_REST_URL and
UPSTASH_REDIS_REST_TOKEN), counters live in Redis and are shared. Without
it, the limiter falls back to memory, which is fine for local development.
"""
import logging
import math
import time
from collections import defaultdict, deque

import httpx

logger = logging.getLogger('portfolio_assistant')


class MemoryRateLimiter:
    """Sliding-window limiter for one process."""

    backend = 'memory'

    def __init__(self, clock=time.monotonic):
        self._clock = clock
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._last_cleanup = 0.0

    def _prune(self, now: float, window: int):
        if now - self._last_cleanup < 60:
            return
        for key, bucket in list(self._buckets.items()):
            while bucket and now - bucket[0] >= window:
                bucket.popleft()
            if not bucket:
                del self._buckets[key]
        self._last_cleanup = now

    async def hit(self, key: str, limit: int, window: int) -> tuple[bool, int]:
        """Record one request. Return (allowed, seconds until the caller may retry)."""
        now = self._clock()
        self._prune(now, window)
        bucket = self._buckets[key]
        while bucket and now - bucket[0] >= window:
            bucket.popleft()
        if len(bucket) >= limit:
            return False, max(1, math.ceil(window - (now - bucket[0])))
        bucket.append(now)
        return True, 0


class UpstashRateLimiter:
    """Fixed-window limiter shared across instances through Upstash's REST API."""

    backend = 'upstash'

    def __init__(self, url: str, token: str, client: httpx.AsyncClient, clock=time.time, prefix='portfolio-chat'):
        self._url = url.rstrip('/')
        self._token = token
        self._client = client
        self._clock = clock
        self._prefix = prefix

    async def hit(self, key: str, limit: int, window: int) -> tuple[bool, int]:
        now = self._clock()
        window_index = int(now // window)
        redis_key = f'{self._prefix}:{key}:{window_index}'
        try:
            response = await self._client.post(
                f'{self._url}/pipeline',
                headers={'Authorization': f'Bearer {self._token}'},
                json=[['INCR', redis_key], ['EXPIRE', redis_key, str(window + 5)]],
                timeout=3.0,
            )
            response.raise_for_status()
            count = int(response.json()[0]['result'])
        except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError):
            # Fail open: a Redis hiccup should not take the chat down. The daily
            # cap and Gemini's own quota still bound spending.
            logger.warning('rate limiter unavailable; allowing request')
            return True, 0
        if count > limit:
            return False, max(1, math.ceil((window_index + 1) * window - now))
        return True, 0
