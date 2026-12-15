"""Rules for dictionary records and importer review files."""
from __future__ import annotations

import re

ALLOWED_REVIEW_STATUS = frozenset(
    {
        "draft",
        "in-review",
        "approved",
        "rejected",
        "needs-consent",
        "needs-review",
        "source-documented-needs-community-review",
        "source-imported-needs-community-review",
    }
)

# The published catalog includes data/signs/index.json at about 68 MB and
# per-language files up to about 20 MB. This cap only stops a runaway file.
# It is not a reason to drop published entries.
MAX_SIGN_FILE_BYTES = 80_000_000

_TOKEN = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
_URL_GLOSS = re.compile(r"^https?://", re.I)
_LEMMA_GLOSS = re.compile(r"^[a-z]{2,8}:lemma$", re.I)
_HEADER_GLOSS = frozenset({"gloss", "lemma", "sign", "entry", "id"})
_MEDIA_KEY = re.compile(r"video|movie|media|clip|image|mp4|webm", re.I)
_MEDIA_VALUE = re.compile(r"\.(?:mp4|webm|mov)(?:$|\?)", re.I)


def strip_cell(value) -> str:
    """Trim importer cells, including unmatched CSV quotes."""
    text = str(value or "").strip()
    if len(text) >= 2 and text[0] == text[-1] and text[0] in "\"'":
        text = text[1:-1].strip()
    return text.strip("\"'").strip()


def is_token(value, *, max_len: int = 160) -> bool:
    text = str(value or "")
    return len(text) <= max_len and bool(_TOKEN.fullmatch(text))


def is_language_id(value) -> bool:
    return is_token(value, max_len=80)


def is_bad_gloss(value) -> bool:
    """True when a new import has no usable written label.

    Published rows keep these glosses. The site displays a readable label
    and the validator does not delete or reject the row.
    """
    gloss = strip_cell(value)
    if not gloss or gloss.lower() == "none":
        return True
    if _URL_GLOSS.match(gloss) or _LEMMA_GLOSS.match(gloss):
        return True
    return gloss.lower() in _HEADER_GLOSS


def is_https_url(value) -> bool:
    if not isinstance(value, str):
        return False
    if any(ord(ch) < 32 or ord(ch) == 127 for ch in value):
        return False
    text = value.strip()
    if not text:
        return False
    if not text.startswith("https://") or "\\" in text:
        return False
    rest = text[len("https://") :]
    if not rest or rest.startswith("/"):
        return False
    host = rest.split("/", 1)[0]
    if not host or "@" in host or " " in host:
        return False
    return True


def sanitize_source_data(data):
    """Drop media locators and scriptable values from new importer metadata."""
    if not isinstance(data, dict):
        return {}
    clean = {}
    for key, value in data.items():
        if _MEDIA_KEY.search(str(key)):
            continue
        if isinstance(value, str) and (
            _MEDIA_VALUE.search(value) or "javascript:" in value.lower()
        ):
            continue
        clean[key] = value
    return clean


def contains_media_locator(value) -> bool:
    if isinstance(value, str):
        lower = value.lower()
        return (
            ".mp4" in lower
            or ".webm" in lower
            or ".mov" in lower
            or "javascript:" in lower
        )
    if isinstance(value, dict):
        return any(contains_media_locator(item) for item in value.values())
    if isinstance(value, list):
        return any(contains_media_locator(item) for item in value)
    return False
