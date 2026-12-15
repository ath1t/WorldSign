# WorldSign

Open-source, community-reviewed sign-language dictionary and learning site. Static files, deployed on Vercel at https://worldsign-theta.vercel.app. There is no server and no dependency install.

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

Check that the deployment is serving files at `/health` (rewritten to `health.json`).

## Test
```bash
python scripts/validate.py
python -m unittest discover -s tests -v
node --test tests/safe-url.test.js
```
GitHub Actions runs these checks. The site has no third-party runtime dependencies, so there is no package lockfile or dependency audit.

## Deploy
Import the repo in Vercel, Framework Preset **Other**, Root Directory `.`, no build command, Output Directory `.`. `vercel.json` sets clean URLs, a `/health` rewrite, and security headers. Do not add a build command.

## Data rules
- Sign languages are distinct natural languages; do not collapse regional varieties.
- Never invent signs or copy third-party media without documented rights and signer consent.
- The published dictionary is the Myanmar Sign Language phrase examples in `data/signs/msl.json`. They are pending community review, not approved entries. Other language files are directory placeholders.
- Bulk EASIER and ASL-LEX imports are not published. `scripts/import_public_datasets.py` writes text-only review files to `data/imports/` (gitignored) and does not modify `data/signs/`.
- Add reviewed entries to `data/signs/<language-id>.json` using `data/sign-template.json`, then rebuild `data/signs/index.json` in language-file order. Do not mark `approved` until review, provenance, media rights, and consent are documented.
- Code is MIT. The MSL phrase examples are CC BY-NC-SA 4.0 and are not covered by the code license. See `LICENSE`.

Validate:
```bash
python scripts/validate.py
```

## Docs
- Roadmap: `ROADMAP.md`
- Community review: `COMMUNITY.md`
- Release: https://github.com/ath1t/WorldSign/releases/tag/v1.0.0
