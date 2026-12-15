import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import quality
import validate


class QualityTests(unittest.TestCase):
    def test_strip_cell_removes_wrapping_and_stray_quotes(self):
        self.assertEqual(quality.strip_cell("  'hello'  "), "hello")
        self.assertEqual(quality.strip_cell("https://example.com/gloss/1'"), "https://example.com/gloss/1")

    def test_bad_glosses_are_rejected(self):
        for gloss in ("", "   ", "https://example.com/sign", "bfi:lemma", "GLOSS", "'https://example.com/a'"):
            self.assertTrue(quality.is_bad_gloss(gloss), gloss)
        self.assertFalse(quality.is_bad_gloss("FIRE HOOK"))
        self.assertFalse(quality.is_bad_gloss("မီးချိတ်"))

    def test_https_url_rules(self):
        self.assertTrue(quality.is_https_url("https://example.com/path"))
        for value in (
            "",
            "http://example.com",
            "javascript:alert(1)",
            "https://user:pass@example.com/a",
            "https://",
            "//example.com",
            "https://example.com/a\n",
            None,
        ):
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

    def test_url_gloss_and_media_locator_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sign = {
                "id": "msl-bad",
                "language": "msl",
                "gloss": "https://example.com/gloss/1",
                "meaning": "hello",
                "category": "greetings",
                "reviewStatus": "needs-review",
                "sourceData": {"video": "https://example.com/a.mp4"},
            }
            _tree(root, [sign])
            errors = "\n".join(validate.validate_tree(root))
            self.assertIn("gloss is missing or not a sign label", errors)
            self.assertIn("media locator", errors)

    def test_index_must_match_language_files(self):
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
        self.assertEqual(validate.validate_tree(ROOT), [])


class SiteTests(unittest.TestCase):
    def test_security_headers_and_asset_references(self):
        vercel = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
        headers = {
            item["key"]: item["value"]
            for block in vercel["headers"]
            if block["source"] == "/(.*)"
            for item in block["headers"]
        }
        policy = headers["Content-Security-Policy"]
        self.assertIn("script-src 'self'", policy)
        self.assertIn("frame-ancestors 'none'", policy)
        self.assertNotIn("script-src 'self' 'unsafe-inline'", policy)
        self.assertEqual(headers["X-Frame-Options"], "DENY")
        self.assertEqual(headers["X-Content-Type-Options"], "nosniff")
        health = json.loads((ROOT / "health.json").read_text(encoding="utf-8"))
        self.assertEqual(health["status"], "ok")
        rewrites = {item["source"]: item["destination"] for item in vercel.get("rewrites", [])}
        self.assertEqual(rewrites.get("/health"), "/health.json")

    def test_pages_do_not_interpolate_html(self):
        flashcards = (ROOT / "learn" / "flashcards.html").read_text(encoding="utf-8")
        flash_js = (ROOT / "learn" / "flashcards.js").read_text(encoding="utf-8")
        self.assertNotIn("innerHTML", flash_js)
        self.assertNotIn("<script>", flashcards.lower())
        self.assertIn("flashcards.js", flashcards)
        app = (ROOT / "assets" / "js" / "app.js").read_text(encoding="utf-8")
        for expression in re.findall(r"innerHTML\s*=\s*([^;]+)", app):
            self.assertNotIn("${", expression)
            self.assertNotIn("+", expression)

    def test_service_worker_skips_redirected_homepage_alias(self):
        worker = (ROOT / "sw.js").read_text(encoding="utf-8")
        self.assertNotIn("index.html", worker)
        self.assertIn("safe-url.js", worker)

    def test_required_files_exist(self):
        for relative in (
            "index.html",
            "assets/css/style.css",
            "assets/js/app.js",
            "assets/js/safe-url.js",
            "assets/js/theme.js",
            "assets/icon.svg",
            "manifest.json",
            "sw.js",
            "learn/learn.js",
            "learn/flashcards.js",
            "contribute/form.js",
            ".env.example",
        ):
            self.assertTrue((ROOT / relative).is_file(), relative)


if __name__ == "__main__":
    unittest.main()
