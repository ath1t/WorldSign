# WorldSign Roadmap

## Principles
- Sign languages are distinct natural languages; never collapse regional varieties.
- No invented signs. No third-party media without documented rights and signer consent.
- Community review before approval. Accessibility first. Burmese/English parity.

## Current state
- Static Vercel site: dictionary directory, search/filters, sources catalogue
- English/Burmese interface labels, theme toggle, accessible navigation
- Contribute form exporting JSON, learn page using approved entries only
- JSON data model, Python validation, GitHub Actions
- Imported phrase-level Myanmar Sign Language examples with provenance

## v0.2 — Trust and data quality
- [ ] Data provenance dashboard: source, licence, consent, review status per entry
- [ ] Validation for duplicate IDs, missing Burmese labels, broken media links
- [ ] Review workflow states: draft, in-review, approved, rejected, needs-consent
- [ ] Source licence warnings in UI where reuse is restricted
- [ ] Accessibility audit: keyboard, screen reader, contrast, captions/transcripts

## v0.3 — Dictionary experience
- [ ] Entry detail pages with video, gloss, meaning, examples, region, handshape
- [ ] Filters: language, region, category, handshape, review status
- [ ] Favorites and recently viewed (local only)
- [ ] Share entry links and QR codes for classrooms
- [ ] Offline PWA for approved entries

## v0.4 — Learning
- [ ] Flashcards, spaced repetition, quizzes from approved entries only
- [ ] Myanmar Sign Language beginner path
- [ ] Practice mode with self-check, no fake sign recognition claims
- [ ] Printable lesson sheets

## v0.5 — Contribution and community
- [ ] Guided contribution wizard with consent checklist
- [ ] Reviewer queue and comments via GitHub issues/PRs
- [ ] Contributor profiles and attribution pages
- [ ] Moderation and takedown process

## v1.0 — Public launch
- [ ] Production domain, SEO/social previews, analytics with privacy note
- [ ] Performance and accessibility budgets
- [ ] Documentation for contributors, reviewers, educators
- [ ] Release notes and community announcement
