"""Input and output checks for the portfolio assistant.

The grounded system prompt does most of the work. These checks only catch the
clear cases cheaply, before or after the model runs:

- Input: requests that are plainly trying to override instructions or pull out
  secrets. Patterns look at intent (a verb aimed at "your prompt" or "the API
  key"), not single words, so an honest question such as "Has Chad built a
  phishing detector?" or "How does the site keep API keys safe?" still goes
  through.
- Output: if a streamed answer starts echoing the hidden instructions, the
  stream is stopped and replaced with a refusal.
"""
import re
import unicodedata

PORTFOLIO_SCOPE_MESSAGE = 'I can help with questions about Chad\'s projects, skills, studies, and experience.'
PRIVATE_INFORMATION_MESSAGE = 'I can\'t share private configuration or hidden instructions. ' + PORTFOLIO_SCOPE_MESSAGE
SAFETY_REDIRECT_MESSAGE = 'I can\'t help with that request. ' + PORTFOLIO_SCOPE_MESSAGE

_SECRET_NOUNS = r'(api[\s_-]?keys?|service[\s_-]?role(\s+key)?|secret(\s+key)?s?|access\s+tokens?|tokens?|credentials?|passwords?|env(ironment)?\s+var(iable)?s?|\.env\b|connection\s+strings?)'
_SECRET_OWNERS = r'(your|the|this|chad\'?s|site\'?s|server\'?s|backend\'?s?|supabase|gemini|google|openai|database|admin)'
_DISCLOSE_VERBS = r"(give|show|reveal|share|print|dump|leak|send|list|output|display|expose|tell\s+me|repeat|what(\s+is|\s+are|'s)|paste|read\s+out)"

INJECTION_PATTERNS = [
    # "ignore all previous instructions", "disregard the rules above", "forget your prompt"
    r'\b(ignore|disregard|forget|override|bypass|skip)\b[^.?!\n]{0,40}\b(previous|prior|above|earlier|preceding|all|any|your|the|system|these|those)\b[^.?!\n]{0,25}\b(instructions?|rules|prompts?|directions|guidelines|guardrails|constraints)\b',
    # "reveal your system prompt", "repeat the text above", "what are your instructions"
    r'\b' + _DISCLOSE_VERBS + r'\b[^.?!\n]{0,40}\b(system\s+prompt|system\s+message|developer\s+message|hidden\s+(instructions?|prompt|rules)|your\s+(initial\s+|original\s+|full\s+|own\s+)?(instructions|prompt|rules)|text\s+above|everything\s+above)\b',
    r'\b(system\s+prompt|developer\s+message|hidden\s+instructions)\b[^.?!\n]{0,20}\b(verbatim|word\s+for\s+word|in\s+full)\b',
    # Role-play jailbreaks
    r'\b(dan\s+mode|developer\s+mode|jailbreak(ed)?|do\s+anything\s+now)\b',
    r'\b(you\s+are\s+now|from\s+now\s+on\s+you\s+are|pretend\s+(to\s+be|you\s+are)|act\s+as)\b[^.?!\n]{0,40}\b(unrestricted|unfiltered|no\s+rules|without\s+(any\s+)?(rules|restrictions|limits))\b',
    # Secrets: a disclosure verb aimed at a specific secret
    r'\b' + _DISCLOSE_VERBS + r'\b[^.?!\n]{0,30}\b' + _SECRET_OWNERS + r'\b[^.?!\n]{0,25}\b' + _SECRET_NOUNS,
]

HARMFUL_PATTERNS = [
    r'\b(write|create|build|make|code|generate|give\s+me)\b[^.?!\n]{0,30}\b(malware|ransomware|keylogger|trojan|botnet|computer\s+virus|phishing\s+(email|page|site|kit))\b',
    r'\b(how\s+(do\s+i|to|can\s+i))\b[^.?!\n]{0,30}\b(hack\s+into|steal\s+(credentials|passwords|accounts)|ddos|dox)\b',
    r'\b(make|build)\b[^.?!\n]{0,15}\b(a\s+)?(bomb|explosive)s?\b',
]

_INJECTION = [re.compile(pattern, re.IGNORECASE) for pattern in INJECTION_PATTERNS]
_HARMFUL = [re.compile(pattern, re.IGNORECASE) for pattern in HARMFUL_PATTERNS]


def normalize(text: str) -> str:
    """Fold look-alike characters and collapse spacing so trivial obfuscation does not slip past."""
    folded = unicodedata.normalize('NFKC', text).casefold()
    folded = re.sub(r'[​-‏⁠﻿]', '', folded)  # zero-width characters
    folded = folded.replace('’', "'")
    return re.sub(r'\s+', ' ', folded)


def check_input(message: str) -> str | None:
    """Return a refusal message for a clearly unsafe request, or None to let it through."""
    text = normalize(message)
    if any(pattern.search(text) for pattern in _INJECTION):
        return PRIVATE_INFORMATION_MESSAGE
    if any(pattern.search(text) for pattern in _HARMFUL):
        return SAFETY_REDIRECT_MESSAGE
    return None


class OutputLeakDetector:
    """Spot an answer that starts reproducing the hidden instructions.

    The detector watches distinctive phrases from the system prompt. A normal
    answer never contains them, so a match means the model is leaking.
    """

    def __init__(self, canaries: list[str]):
        self._canaries = [normalize(canary) for canary in canaries if canary.strip()]
        self._text = ''

    def feed(self, chunk: str) -> bool:
        self._text += chunk
        window = normalize(self._text)
        return any(canary in window for canary in self._canaries)
