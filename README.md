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
Open `http://localhost:8000`.

## Deploy
Import the repo in Vercel, Framework Preset **Other**, Root Directory `.`, no build command, Output Directory `.`.

## Data rules
- Sign languages are distinct natural languages; do not collapse regional varieties.
- Never invent signs or copy third-party media without documented rights and signer consent.
- Approved dataset is currently empty. Imported examples are pending community review, not approved entries.
- Add entries to `data/signs/<language-id>.json` using `data/sign-template.json`; do not mark `approved` until review, provenance, media rights, and consent are documented.

Validate:
```bash
python scripts/validate.py
```

## Docs
- Roadmap: `ROADMAP.md`
- Community review: `COMMUNITY.md`
- Release: https://github.com/ath1t/WorldSign/releases/tag/v1.0.0
