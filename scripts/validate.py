#!/usr/bin/env python3
"""Validate the published dictionary and research catalogue.

The full catalog stays published. Placeholder glosses, empty meanings, and
source-data video URLs are reported by the site, not rejected here.
"""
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


def is_https_url(value) -> bool:
    return quality.is_https_url(value)


def _url_problem(entry_id: str, label: str, value) -> str | None:
    if value in (None, ""):
        return None
    if not is_https_url(value):
        return f"{entry_id}: {label} must be an https URL"
    return None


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
    if status == "approved":
        consent = entry.get("consent")
        documented = isinstance(consent, dict) and consent.get("documented") is True
        if not documented:
            problems.append(f"{label}: approved without documented consent")
        if not (entry.get("source") or entry.get("provenance")):
            problems.append(f"{label}: approved without provenance")
    source = entry.get("source") if isinstance(entry.get("source"), dict) else {}
    media = entry.get("media") if isinstance(entry.get("media"), dict) else {}
    for field, value in (
        ("source URL", source.get("url")),
        ("media URL", media.get("url")),
        ("original entry URL", source.get("originalEntryUrl")),
    ):
        problem = _url_problem(label, field, value)
        if problem:
            problems.append(problem)
    if isinstance(media.get("url"), str) and "javascript:" in media.get("url", "").lower():
        problems.append(f"{label}: media URL is not a safe https URL")
    return problems


def catalog_summary(by_language: dict[str, int], approved_by_language: dict[str, int], total: int) -> dict:
    approved = sum(approved_by_language.values())
    return {
        "schemaVersion": "1.1.0",
        "entries": total,
        "approvedWithConsent": approved,
        "approvedWithConsentByLanguage": {
            language: count for language, count in sorted(approved_by_language.items()) if count
        },
        "byLanguage": {language: by_language[language] for language in sorted(by_language)},
    }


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

    by_id = {}
    by_language = {language_id: 0 for language_id in lang_ids}
    approved_by_language: dict[str, int] = {}
    language_files = sorted(path for path in sign_dir.glob("*.json") if path.name != "index.json")
    file_ids = {path.stem for path in language_files}
    for language_id in sorted(lang_ids - file_ids):
        errors.append(f"missing data/signs/{language_id}.json")
    for language_id in sorted(file_ids - lang_ids):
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
        by_language[path.stem] = len(entries)
        for entry in entries:
            problems = entry_problems(entry, lang_ids=lang_ids, cat_ids=cat_ids, file_language=path.stem)
            errors.extend(f"{path.name}: {problem}" for problem in problems)
            if not isinstance(entry, dict):
                continue
            entry_id = entry.get("id")
            if isinstance(entry_id, str):
                if entry_id in by_id:
                    errors.append(f"duplicate sign id: {entry_id}")
                else:
                    by_id[entry_id] = entry
            consent = entry.get("consent") if isinstance(entry.get("consent"), dict) else {}
            if entry.get("reviewStatus") == "approved" and consent.get("documented") is True:
                approved_by_language[path.stem] = approved_by_language.get(path.stem, 0) + 1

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
            if not isinstance(index_signs, list):
                errors.append("index.json: signs must be a list")
            else:
                index_ids = []
                index_by_id = {}
                for entry in index_signs:
                    if isinstance(entry, dict) and isinstance(entry.get("id"), str):
                        index_ids.append(entry["id"])
                        index_by_id[entry["id"]] = entry
                if len(index_ids) != len(set(index_ids)):
                    errors.append("index.json: duplicate sign id")
                if set(index_by_id) != set(by_id):
                    errors.append("index.json: sign ids must match the per-language files")
                else:
                    for entry_id, entry in by_id.items():
                        if index_by_id[entry_id] != entry:
                            errors.append(f"index.json: {entry_id} does not match the language file")
                            break
        else:
            errors.append("index.json: expected an object")

    expected = catalog_summary(by_language, approved_by_language, len(by_id))
    stats_path = data / "catalog-stats.json"
    stats = load_json(stats_path, errors) if stats_path.exists() else None
    if stats is None:
        if not stats_path.exists():
            errors.append("missing data/catalog-stats.json")
    elif stats != expected:
        errors.append("catalog-stats.json does not match the published sign files")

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
    return errors


def write_catalog_stats(root: Path) -> dict:
    """Refresh data/catalog-stats.json from the current sign files."""
    errors: list[str] = []
    data = root / "data"
    languages = json.loads((data / "languages.json").read_text(encoding="utf-8"))["languages"]
    by_language = {language["id"]: 0 for language in languages}
    approved_by_language: dict[str, int] = {}
    total = 0
    sign_dir = data / "signs"
    for path in sorted(sign_dir.glob("*.json")):
        if path.name == "index.json":
            continue
        payload = json.loads(path.read_text(encoding="utf-8"))
        entries = payload.get("signs") or []
        by_language[path.stem] = len(entries)
        total += len(entries)
        for entry in entries:
            consent = entry.get("consent") if isinstance(entry.get("consent"), dict) else {}
            if entry.get("reviewStatus") == "approved" and consent.get("documented") is True:
                approved_by_language[path.stem] = approved_by_language.get(path.stem, 0) + 1
    summary = catalog_summary(by_language, approved_by_language, total)
    (data / "catalog-stats.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    if errors:
        print("\n".join(errors), file=sys.stderr)
    return summary


def main() -> int:
    if "--write-stats" in sys.argv:
        summary = write_catalog_stats(ROOT)
        print(f"Wrote data/catalog-stats.json with {summary['entries']} entries.")
    errors = validate_tree(ROOT)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        print(f"Validation failed with {len(errors)} problems.", file=sys.stderr)
        return 1
    stats = json.loads((ROOT / "data" / "catalog-stats.json").read_text(encoding="utf-8"))
    languages = json.loads((ROOT / "data" / "languages.json").read_text(encoding="utf-8"))["languages"]
    categories = json.loads((ROOT / "data" / "categories.json").read_text(encoding="utf-8"))["categories"]
    sources = json.loads((ROOT / "data" / "sources.json").read_text(encoding="utf-8"))["sources"]
    print(
        f"Validation passed. Languages: {len(languages)} | Categories: {len(categories)} | "
        f"Published signs: {stats['entries']} | Sources: {len(sources)}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
