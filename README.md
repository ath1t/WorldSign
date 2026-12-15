# WorldSign

Open-source, community-reviewed sign-language dictionary and learning site. Static, built for Vercel.

## Features
- Language directory and research catalogue
- Search with language/category filters
- English and Burmese interface
- Accessible navigation, focus states, reduced-motion support
- Contribution form exporting JSON locally
- Approved-only learning flashcards
- Offline PWA app shell

## Run locally
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`. No environment variables are required. See `.env.example`.

Check that a deployment is serving files at `/health` (rewritten to `health.json`).

## Test
```bash
python scripts/validate.py
python -m unittest discover -s tests -v
node --test tests/safe-url.test.js tests/labels.test.js
```
GitHub Actions runs these checks, plus Python and JavaScript syntax checks. The site has no third-party runtime dependencies.

## Deploy
Import the repo in Vercel, Framework Preset **Other**, Root Directory `.`, no build command, Output Directory `.`. `vercel.json` sets clean URLs, a `/health` rewrite, and security headers including a Content-Security-Policy. Do not add a build command.

## Data rules
- Sign languages are distinct natural languages; do not collapse regional varieties.
- Never invent signs or copy third-party media without documented rights and signer consent.
- The published dictionary is the full catalog in `data/signs/`: 55,284 entries in `index.json` and the per-language files (including bfi, dse, fsl, gsg, gss, pso, sgg, swl, and msl). They are pending community review, not approved entries.
- Some imported glosses are placeholders (`language:lemma`, `None`, or a source URL). They stay in the catalog. The site shows a readable label and keeps the recorded gloss in the sign details.
- Some source records include third-party video URLs in `sourceData`. Those URLs stay in the published data. The site does not play them or present them as approved media.
- `scripts/import_public_datasets.py` writes text-only review files to `data/imports/` (gitignored). It does not add, delete, or rewrite `data/signs/`. A failed download does not replace an existing review file.
- Add reviewed entries to `data/signs/<language-id>.json` using `data/sign-template.json`, then rebuild `data/signs/index.json` and `data/catalog-stats.json` (`python scripts/validate.py --write-stats`). Do not mark `approved` until review, provenance, media rights, and consent are documented.
- Code is MIT. The MSL phrase examples are CC BY-NC-SA 4.0 and are not covered by the code license. See `LICENSE`.

Validate:
```bash
python scripts/validate.py
```

## Docs
- Roadmap: `ROADMAP.md`
- Community review: `COMMUNITY.md`
- Release: https://github.com/ath1t/WorldSign/releases/tag/v1.0.0
