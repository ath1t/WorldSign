#!/usr/bin/env python3
"""Validate the published dictionary and research catalogue."""
from __future__ import annotations

import json
import sys
from pathlib import Path

import quality

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_SOURCE_FIELDS = {
    "id",
    "name",
    "languages",
    "region",
    "kind",
    "size",
    "license",
    "reuse",
    "status",
    "url",
    "evidence",
}


def load_json(path: Path, errors: list[str]):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"{path.name}: {exc}")
        return None


def _url_problem(entry_id: str, label: str, value) -> str | None:
    if value in (None, ""):
        return None
    if not is_https_url(value):
        return f"{entry_id}: {label} must be an https URL"
    return None


def is_https_url(value) -> bool:
    return quality.is_https_url(value)


def entry_problems(entry, *, lang_ids: set[str], cat_ids: set[str], file_language: str | None) -> list[str]:
    if not isinstance(entry, dict):
        return ["entry is not an object"]
    entry_id = entry.get("id")
    label = entry_id if isinstance(entry_id, str) else "<missing id>"
    problems = []
    if not quality.is_token(entry_id):
        problems.append(f"{label}: id must be lowercase letters, numbers, and hyphens")
    language = entry.get("language")
    if language not in lang_ids:
        problems.append(f"{label}: unknown language")
    if file_language is not None and language != file_language:
        problems.append(f"{label}: language does not match {file_language}.json")
    category = entry.get("category")
    if category not in cat_ids:
        problems.append(f"{label}: unknown category")
    status = entry.get("reviewStatus")
    if status not in quality.ALLOWED_REVIEW_STATUS:
        problems.append(f"{label}: invalid reviewStatus {status}")
    if quality.is_bad_gloss(entry.get("gloss")):
        problems.append(f"{label}: gloss is missing or not a sign label")
    meaning = entry.get("meaning")
    if not isinstance(meaning, str) or not meaning.strip():
        problems.append(f"{label}: meaning is required")
    if status == "approved":
        consent = entry.get("consent")
        documented = isinstance(consent, dict) and consent.get("documented") is True
        if not documented:
            problems.append(f"{label}: approved without documented consent")
        if not (entry.get("source") or entry.get("provenance")):
            problems.append(f"{label}: approved without provenance")
    source = entry.get("source") if isinstance(entry.get("source"), dict) else {}
    for field, value in (("source URL", source.get("url")), ("media URL", (entry.get("media") or {}).get("url") if isinstance(entry.get("media"), dict) else None), ("original entry URL", source.get("originalEntryUrl"))):
        problem = _url_problem(label, field, value)
        if problem:
            problems.append(problem)
    source_data = entry.get("sourceData")
    if source_data is not None and quality.contains_media_locator(source_data):
        problems.append(f"{label}: sourceData contains a media locator")
    media = entry.get("media")
    if isinstance(media, dict) and quality.contains_media_locator(media.get("url")):
        problems.append(f"{label}: media URL contains a media locator")
    return problems


def validate_tree(root: Path) -> list[str]:
    errors: list[str] = []
    data = root / "data"
    languages_doc = load_json(data / "languages.json", errors) or {}
    categories_doc = load_json(data / "categories.json", errors) or {}
    languages = languages_doc.get("languages") if isinstance(languages_doc, dict) else None
    categories = categories_doc.get("categories") if isinstance(categories_doc, dict) else None
    if not isinstance(languages, list):
        errors.append("languages.json: languages must be a list")
        languages = []
    if not isinstance(categories, list):
        errors.append("categories.json: categories must be a list")
        categories = []
    lang_ids = set()
    for language in languages:
        if not isinstance(language, dict) or not quality.is_language_id(language.get("id")):
            errors.append(f"invalid language record: {language!r}")
            continue
        if language["id"] in lang_ids:
            errors.append(f"duplicate language id: {language['id']}")
        lang_ids.add(language["id"])
    cat_ids = set()
    for category in categories:
        if not isinstance(category, dict) or not quality.is_token(category.get("id")):
            errors.append(f"invalid category record: {category!r}")
            continue
        if category["id"] in cat_ids:
            errors.append(f"duplicate category id: {category['id']}")
        cat_ids.add(category["id"])

    sign_dir = data / "signs"
    if not sign_dir.is_dir():
        errors.append("data/signs is missing")
        return errors

    collected = []
    seen = set()
    language_files = sorted(path for path in sign_dir.glob("*.json") if path.name != "index.json")
    file_ids = {path.stem for path in language_files}
    missing_files = lang_ids - file_ids
    extra_files = file_ids - lang_ids
    for language_id in sorted(missing_files):
        errors.append(f"missing data/signs/{language_id}.json")
    for language_id in sorted(extra_files):
        errors.append(f"data/signs/{language_id}.json has no languages.json entry")

    for path in language_files:
        if path.stat().st_size > quality.MAX_SIGN_FILE_BYTES:
            errors.append(f"{path.name}: file exceeds {quality.MAX_SIGN_FILE_BYTES} bytes")
            continue
        payload = load_json(path, errors)
        if not isinstance(payload, dict):
            errors.append(f"{path.name}: expected an object")
            continue
        if payload.get("language") != path.stem:
            errors.append(f"{path.name}: language field must be {path.stem}")
        entries = payload.get("signs")
        if not isinstance(entries, list):
            errors.append(f"{path.name}: signs must be a list")
            continue
        for entry in entries:
            problems = entry_problems(entry, lang_ids=lang_ids, cat_ids=cat_ids, file_language=path.stem)
            errors.extend(f"{path.name}: {problem}" for problem in problems)
            entry_id = entry.get("id") if isinstance(entry, dict) else None
            if isinstance(entry_id, str):
                if entry_id in seen:
                    errors.append(f"duplicate sign id: {entry_id}")
                seen.add(entry_id)
            collected.append(entry)

    index_path = sign_dir / "index.json"
    if not index_path.exists():
        errors.append("missing data/signs/index.json")
    elif index_path.stat().st_size > quality.MAX_SIGN_FILE_BYTES:
        errors.append(f"index.json: file exceeds {quality.MAX_SIGN_FILE_BYTES} bytes")
    else:
        index_doc = load_json(index_path, errors)
        if isinstance(index_doc, dict):
            if index_doc.get("schemaVersion") != "1.1.0":
                errors.append("index.json: schemaVersion must be 1.1.0")
            index_signs = index_doc.get("signs")
            if index_signs != collected:
                errors.append("index.json: signs must match the per-language files in filename order")
        else:
            errors.append("index.json: expected an object")

    sources_doc = load_json(data / "sources.json", errors)
    sources = sources_doc.get("sources") if isinstance(sources_doc, dict) else None
    if not isinstance(sources, list):
        errors.append("sources.json: sources must be a list")
        sources = []
    for source in sources:
        if not isinstance(source, dict):
            errors.append("source entry is not an object")
            continue
        missing = REQUIRED_SOURCE_FIELDS - source.keys()
        source_id = source.get("id", "<unknown>")
        if missing:
            errors.append(f"source {source_id} missing fields: {sorted(missing)}")
        url = source.get("url")
        if not is_https_url(url):
            errors.append(f"source {source_id} has a non-HTTPS URL")
        if quality.contains_media_locator(source.get("url")):
            errors.append(f"source {source_id} URL points at a media file")
    return errors


def main() -> int:
    errors = validate_tree(ROOT)
    sign_count = 0
    index_path = ROOT / "data" / "signs" / "index.json"
    if index_path.exists():
        try:
            sign_count = len(json.loads(index_path.read_text(encoding="utf-8")).get("signs", []))
        except Exception:
            sign_count = 0
    if errors:
        print("\n".join(errors), file=sys.stderr)
        print(f"Validation failed with {len(errors)} problems.", file=sys.stderr)
        return 1
    languages = json.loads((ROOT / "data" / "languages.json").read_text(encoding="utf-8"))["languages"]
    categories = json.loads((ROOT / "data" / "categories.json").read_text(encoding="utf-8"))["categories"]
    sources = json.loads((ROOT / "data" / "sources.json").read_text(encoding="utf-8"))["sources"]
    print(
        f"Validation passed. Languages: {len(languages)} | Categories: {len(categories)} | "
        f"Published signs: {sign_count} | Sources: {len(sources)}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
