import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import import_public_datasets as importer
import quality
import validate


class QualityTests(unittest.TestCase):
    def test_strip_cell_removes_wrapping_and_stray_quotes(self):
        self.assertEqual(quality.strip_cell("  'hello'  "), "hello")
        self.assertEqual(quality.strip_cell("https://example.com/gloss/1'"), "https://example.com/gloss/1")

    def test_bad_glosses_are_flagged_for_new_imports(self):
        for gloss in ("", "   ", "None", "https://example.com/sign", "bfi:lemma", "GLOSS"):
            self.assertTrue(quality.is_bad_gloss(gloss), gloss)
        self.assertFalse(quality.is_bad_gloss("FIRE HOOK"))
        self.assertFalse(quality.is_bad_gloss("မီးချိတ်"))

    def test_https_url_rules(self):
        self.assertTrue(quality.is_https_url("https://example.com/path"))
        for value in ("", "http://example.com", "javascript:alert(1)", "https://user:pass@example.com/a", "https://", None):
            self.assertFalse(quality.is_https_url(value), value)

    def test_sanitize_source_data_drops_media(self):
        clean = quality.sanitize_source_data(
            {
                "gloss": "ABOUT",
                "video": "https://example.com/a.mp4",
                "note": "see clip.mp4",
                "page": "https://example.com/about",
            }
        )
        self.assertEqual(clean, {"gloss": "ABOUT", "page": "https://example.com/about"})

    def test_published_catalog_cap_fits_the_full_index(self):
        self.assertGreaterEqual(quality.MAX_SIGN_FILE_BYTES, 70_000_000)


def _write(path: Path, payload) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _tree(root: Path, signs=None, index_signs=None, source_url="https://example.com/source"):
    if signs is None:
        signs = [
            {
                "id": "msl-hello",
                "language": "msl",
                "gloss": "HELLO",
                "meaning": "hello",
                "category": "greetings",
                "reviewStatus": "needs-review",
                "source": {"url": "https://example.com/corpus"},
                "media": {"type": "none", "url": ""},
                "consent": {"documented": False},
            }
        ]
    _write(root / "data" / "languages.json", {"languages": [{"id": "msl", "name": "MSL"}]})
    _write(root / "data" / "categories.json", {"categories": [{"id": "greetings", "label": "Greetings"}]})
    _write(
        root / "data" / "sources.json",
        {
            "sources": [
                {
                    "id": "example",
                    "name": "Example",
                    "languages": ["MSL"],
                    "region": "Myanmar",
                    "kind": "notes",
                    "size": "1",
                    "license": "test",
                    "reuse": "test",
                    "status": "test",
                    "url": source_url,
                    "evidence": "test",
                }
            ]
        },
    )
    _write(root / "data" / "signs" / "msl.json", {"language": "msl", "signs": signs})
    _write(
        root / "data" / "signs" / "index.json",
        {"schemaVersion": "1.1.0", "signs": signs if index_signs is None else index_signs},
    )
    summary = validate.catalog_summary({"msl": len(signs)}, {}, len(signs))
    _write(root / "data" / "catalog-stats.json", summary)


class ValidateTests(unittest.TestCase):
    def test_minimal_tree_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _tree(root)
            self.assertEqual(validate.validate_tree(root), [])

    def test_approved_without_consent_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sign = {
                "id": "msl-hello",
                "language": "msl",
                "gloss": "HELLO",
                "meaning": "hello",
                "category": "greetings",
                "reviewStatus": "approved",
                "source": {"url": "https://example.com/corpus"},
                "consent": {"documented": False},
            }
            _tree(root, [sign])
            errors = validate.validate_tree(root)
            self.assertTrue(any("approved without documented consent" in error for error in errors))

    def test_placeholder_gloss_and_source_video_stay_valid(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sign = {
                "id": "msl-placeholder",
                "language": "msl",
                "gloss": "https://example.com/dictionary/gloss/1",
                "meaning": "",
                "category": "greetings",
                "reviewStatus": "source-imported-needs-community-review",
                "source": {"url": "https://example.com/corpus"},
                "sourceData": {"video": "https://example.com/a.mp4", "gloss": "https://example.com/dictionary/gloss/1"},
            }
            _tree(root, [sign])
            self.assertEqual(validate.validate_tree(root), [])

    def test_unsafe_source_url_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sign = {
                "id": "msl-bad",
                "language": "msl",
                "gloss": "HELLO",
                "meaning": "hello",
                "category": "greetings",
                "reviewStatus": "needs-review",
                "source": {"url": "javascript:alert(1)"},
            }
            _tree(root, [sign])
            errors = "\n".join(validate.validate_tree(root))
            self.assertIn("https", errors)

    def test_index_must_contain_the_same_entries(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _tree(root, index_signs=[])
            errors = validate.validate_tree(root)
            self.assertTrue(any("index.json" in error for error in errors))

    def test_oversized_sign_file_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _tree(root)
            original = quality.MAX_SIGN_FILE_BYTES
            quality.MAX_SIGN_FILE_BYTES = 10
            try:
                errors = validate.validate_tree(root)
            finally:
                quality.MAX_SIGN_FILE_BYTES = original
            self.assertTrue(any("exceeds" in error for error in errors))

    def test_published_repository_passes(self):
        errors = validate.validate_tree(ROOT)
        self.assertEqual(errors, [])
        stats = json.loads((ROOT / "data" / "catalog-stats.json").read_text(encoding="utf-8"))
        self.assertEqual(stats["entries"], 55284)
        self.assertEqual(sum(stats["byLanguage"].values()), 55284)


class ImporterTests(unittest.TestCase):
    def test_newer_record_wins_on_id_collision(self):
        merged = importer.newer_wins(
            [
                {"id": "a", "gloss": "OLD"},
                {"id": "a", "gloss": "NEW"},
                {"id": "b", "gloss": "B"},
            ]
        )
        self.assertEqual([row["gloss"] for row in merged], ["NEW", "B"])

    def test_stable_id_does_not_use_a_row_number(self):
        row = {"signidwordnet": "bsl.2577", "gloss": "ABOUT"}
        self.assertEqual(importer.stable_source_id(row), "bsl.2577")
        self.assertEqual(importer.entry_id("easier", "bfi", row), "easier-bfi-bsl-2577")
        self.assertEqual(importer.entry_id("easier", "bfi", row), importer.entry_id("easier", "bfi", dict(row)))
        hashed = importer.entry_id("easier", "bfi", {"gloss": "ABOUT", "links": "https://example.com/a"})
        self.assertNotEqual(hashed, "easier-bfi-1")
        self.assertNotEqual(hashed, "easier-bfi-2")

    def test_failed_download_does_not_rewrite_review_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / "data" / "imports" / "easier.json"
            target.parent.mkdir(parents=True)
            target.write_text("keep", encoding="utf-8")
            signs = root / "data" / "signs" / "index.json"
            signs.parent.mkdir(parents=True)
            signs.write_text('{"signs":[1,2,3]}', encoding="utf-8")
            self.assertFalse(importer.write_review_file(root, "easier.json", {"signs": []}, complete=False))
            self.assertEqual(target.read_text(encoding="utf-8"), "keep")
            self.assertEqual(signs.read_text(encoding="utf-8"), '{"signs":[1,2,3]}')

    def test_review_writer_refuses_the_published_dictionary(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            with self.assertRaises(RuntimeError):
                importer.write_review_file(root, "../signs/index.json", {"signs": []}, complete=True)


class SiteTests(unittest.TestCase):
    def test_security_headers_and_health(self):
        vercel = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
        headers = {
            item["key"]: item["value"]
            for block in vercel["headers"]
            if block["source"] == "/(.*)"
            for item in block["headers"]
        }
        policy = headers["Content-Security-Policy"]
        self.assertIn("script-src 'self'", policy)
        self.assertNotIn("unsafe-inline", policy.split("style-src")[0])
        self.assertIn("frame-ancestors 'none'", policy)
        self.assertEqual(headers["X-Frame-Options"], "DENY")
        self.assertEqual(headers["X-Content-Type-Options"], "nosniff")
        health = json.loads((ROOT / "health.json").read_text(encoding="utf-8"))
        self.assertEqual(health["status"], "ok")
        rewrites = {item["source"]: item["destination"] for item in vercel.get("rewrites", [])}
        self.assertEqual(rewrites.get("/health"), "/health.json")

    def test_pages_keep_scripts_external_and_root_absolute(self):
        pages = ["index.html", "learn/index.html", "learn/flashcards.html", "contribute/index.html"]
        for relative in pages:
            text = (ROOT / relative).read_text(encoding="utf-8")
            self.assertIsNone(re.search(r"<script(?![^>]*\bsrc=)[^>]*>", text, re.I), relative)
            for src in re.findall(r'<script[^>]+src="([^"]+)"', text):
                self.assertTrue(src.startswith("/"), f"{relative} -> {src}")
            self.assertIn("https://github.com/ath1t/WorldSign", text)
            self.assertNotIn('href="https://github.com/"', text)
            self.assertIn('rel="manifest"', text)
            self.assertIn('rel="icon"', text)
            self.assertIn('class="skip-link"', text)
            self.assertIn('id="site-nav"', text)

    def test_pages_do_not_interpolate_html_or_fetch_the_full_index_for_counts(self):
        for relative in ("assets/js/app.js", "learn/learn.js", "learn/flashcards.js", "contribute/form.js"):
            text = (ROOT / relative).read_text(encoding="utf-8")
            self.assertNotIn("innerHTML", text, relative)
            self.assertNotIn("signs/index.json", text, relative)
            self.assertNotIn("../data/", text, relative)
        flash = (ROOT / "learn" / "flashcards.html").read_text(encoding="utf-8")
        self.assertIn("/learn/flashcards.js", flash)
        learn = (ROOT / "learn" / "learn.js").read_text(encoding="utf-8")
        self.assertIn("/data/catalog-stats.json", learn)
        form = (ROOT / "contribute" / "form.js").read_text(encoding="utf-8")
        self.assertIn('reviewStatus: "draft"', form)
        app = (ROOT / "assets" / "js" / "app.js").read_text(encoding="utf-8")
        self.assertIn("PAGE_SIZE = 24", app)
        self.assertIn("isSafeHttpUrl", app)

    def test_service_worker_skips_redirect_alias_and_dictionary_files(self):
        worker = (ROOT / "sw.js").read_text(encoding="utf-8")
        self.assertNotIn("index.html", worker)
        self.assertIn("/data/signs/", worker)
        self.assertIn("safe-url.js", worker)
        self.assertIn("redirected", worker)

    def test_required_files_exist(self):
        for relative in (
            "index.html",
            "assets/css/style.css",
            "assets/js/app.js",
            "assets/js/safe-url.js",
            "assets/js/theme.js",
            "assets/js/i18n.js",
            "assets/js/shell.js",
            "assets/icon.svg",
            "manifest.json",
            "sw.js",
            "learn/learn.js",
            "learn/flashcards.js",
            "contribute/form.js",
            ".env.example",
            "health.json",
            "data/catalog-stats.json",
        ):
            self.assertTrue((ROOT / relative).is_file(), relative)


if __name__ == "__main__":
    unittest.main()
