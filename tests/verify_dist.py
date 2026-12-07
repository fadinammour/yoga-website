"""Post-build static output audit (run explicitly after `npm run build`)."""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

DIST = Path("dist")
MANIFEST = Path("src/data/site-content.json")
BASE_PATH = os.environ.get("BASE_PATH", "/yoga-website").rstrip("/")


def _load_manifest() -> dict:
    if MANIFEST.exists():
        return json.loads(MANIFEST.read_text(encoding="utf-8"))
    return json.loads(Path("src/data/sample-content.json").read_text(encoding="utf-8"))


def test_all_expected_routes_exist():
    assert DIST.is_dir(), "dist/ does not exist — run `npm run build` first"
    expected = [
        "index.html",
        "404.html",
        "fr/index.html",
        "fr/yoga/index.html",
        "fr/photographie/index.html",
        "fr/a-propos/index.html",
        "fr/contact/index.html",
        "fr/mentions-legales/index.html",
        "en/index.html",
        "en/yoga/index.html",
        "en/photography/index.html",
        "en/about/index.html",
        "en/contact/index.html",
        "en/legal/index.html",
    ]
    manifest = _load_manifest()
    for album in manifest.get("albums", []):
        slug = album["slug"]
        expected.append(f"fr/photographie/{slug}/index.html")
        expected.append(f"en/photography/{slug}/index.html")

    missing = [rel for rel in expected if not (DIST / rel).is_file()]
    assert not missing, f"Missing built routes: {missing}"


def test_localized_pages_have_single_h1_lang_and_hreflang():
    for lang_dir in ("fr", "en"):
        for html_file in (DIST / lang_dir).rglob("*.html"):
            html = html_file.read_text(encoding="utf-8")
            assert f'<html lang="{lang_dir}"' in html, f"Wrong html lang in {html_file}"
            h1_count = len(re.findall(r"<h1\b", html))
            assert h1_count == 1, f"Expected 1 <h1> in {html_file}, found {h1_count}"
            assert 'hreflang="fr"' in html, f"Missing hreflang=fr in {html_file}"
            assert 'hreflang="en"' in html, f"Missing hreflang=en in {html_file}"


def test_text_pages_ship_zero_javascript():
    zero_js_pages = [
        "fr/index.html",
        "fr/yoga/index.html",
        "fr/photographie/index.html",
        "fr/a-propos/index.html",
        "fr/mentions-legales/index.html",
        "en/index.html",
        "en/yoga/index.html",
        "en/photography/index.html",
        "en/about/index.html",
        "en/legal/index.html",
    ]
    for rel in zero_js_pages:
        html = (DIST / rel).read_text(encoding="utf-8")
        assert "<script" not in html, f"Unexpected <script> tag in zero-JS page {rel}"


def test_all_media_references_exist_in_dist():
    media_re = re.compile(r'(?:src|srcset|content)="([^"]*/media/[^"]+)"')
    checked = 0
    for html_file in DIST.rglob("*.html"):
        html = html_file.read_text(encoding="utf-8")
        for match in media_re.finditer(html):
            attr_val = match.group(1)
            for candidate in attr_val.split(","):
                url = candidate.strip().split(" ")[0]
                if "/media/" not in url:
                    continue
                rel_media = "media/" + url.split("/media/", 1)[1]
                assert (DIST / rel_media).is_file(), (
                    f"Broken media reference '{url}' in {html_file} (expected {DIST / rel_media})"
                )
                checked += 1
    assert checked > 0, "Expected at least one /media/ reference in built HTML"
