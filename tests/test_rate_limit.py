import asyncio

import httpx

from api._rate_limit import MemoryRateLimiter, UpstashRateLimiter


def run(coro):
    return asyncio.run(coro)


def test_memory_limiter_window():
    now = [0.0]
    limiter = MemoryRateLimiter(clock=lambda: now[0])
    assert run(limiter.hit('a', 2, 10)) == (True, 0)
    assert run(limiter.hit('a', 2, 10)) == (True, 0)
    allowed, retry = run(limiter.hit('a', 2, 10))
    assert not allowed and retry == 10
    now[0] = 10.5
    assert run(limiter.hit('a', 2, 10))[0]


def test_upstash_limiter_uses_shared_counter():
    counts = {}

    def handler(request):
        commands = __import__('json').loads(request.content)
        key = commands[0][1]
        counts[key] = counts.get(key, 0) + 1
        return httpx.Response(200, json=[{'result': counts[key]}, {'result': 1}])

    async def scenario():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            limiter = UpstashRateLimiter('https://redis.example', 'token', client, clock=lambda: 100.0)
            results = [await limiter.hit('ip:1', 2, 60) for _ in range(3)]
        return results

    results = run(scenario())
    assert [allowed for allowed, _ in results] == [True, True, False]
    assert results[2][1] == 20  # window 1 ends at 120s


def test_upstash_failure_fails_open():
    async def scenario():
        async with httpx.AsyncClient(transport=httpx.MockTransport(lambda r: httpx.Response(500))) as client:
            return await UpstashRateLimiter('https://redis.example', 't', client).hit('ip:1', 1, 60)

    assert run(scenario()) == (True, 0)
