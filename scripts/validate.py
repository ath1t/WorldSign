#!/usr/bin/env python3
import json, pathlib, sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
errors=[]
def load(p):
    try:return json.loads(p.read_text(encoding="utf-8"))
    except Exception as e:errors.append(f"{p.relative_to(ROOT)}: {e}");return {}
langs=load(ROOT/"data/languages.json").get("languages",[])
cats=load(ROOT/"data/categories.json").get("categories",[])
data=load(ROOT/"data/signs/index.json").get("signs",[])
lang_ids={x["id"] for x in langs};cat_ids={x["id"] for x in cats};seen=set()
for s in data:
    sid=s.get("id")
    if not sid or sid in seen:errors.append(f"Missing/duplicate sign id: {sid}")
    seen.add(sid)
    if s.get("language") not in lang_ids:errors.append(f"{sid}: unknown language")
    if s.get("category") not in cat_ids:errors.append(f"{sid}: unknown category")
    if s.get("reviewStatus")=="approved" and not s.get("consent",{}).get("documented"):errors.append(f"{sid}: approved without documented consent")
print(f"Languages: {len(langs)} | Categories: {len(cats)} | Sign entries: {len(data)}")
if errors:
    print("\\n".join(errors));sys.exit(1)
print("Validation passed.")

# Validate the research source catalogue (metadata only; no media is copied).
sources = json.loads((ROOT / "data/sources.json").read_text(encoding="utf-8"))["sources"]
required_source_fields = {"id", "name", "languages", "region", "kind", "size", "license", "reuse", "status", "url", "evidence"}
for source in sources:
    missing = required_source_fields - source.keys()
    if missing:
        raise SystemExit(f"Source {source.get('id', '<unknown>')} missing fields: {sorted(missing)}")
    if not source["url"].startswith("https://"):
        raise SystemExit(f"Source {source['id']} has a non-HTTPS URL")
print(f"Research sources: {len(sources)}")

# v0.2 trust checks across per-language sign files
allowed_status={"draft","in-review","approved","rejected","needs-consent"}
for path in sorted((ROOT/"data/signs").glob("*.json")):
    payload=load(path); entries=payload.get("signs",payload if isinstance(payload,list) else [])
    for s in entries:
        status=s.get("reviewStatus","draft")
        if status not in allowed_status: errors.append(f"{path.name}:{s.get('id')}: invalid reviewStatus {status}")
        if status=="approved" and not (s.get("source") or s.get("provenance")): errors.append(f"{path.name}:{s.get('id')}: approved without provenance")
if errors:
    print("\n".join(errors)); sys.exit(1)
print("Trust validation passed.")
