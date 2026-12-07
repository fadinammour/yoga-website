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


def test_base_path_prefixed_and_deploy_workflow_cron_safe():
    fr_home = (DIST / "fr/index.html").read_text(encoding="utf-8")
    expected_prefix = f"{BASE_PATH}/fr/" if BASE_PATH else "/fr/"
    assert f'href="{expected_prefix}"' in fr_home, (
        f"Expected BASE_PATH prefix '{expected_prefix}' in dist/fr/index.html"
    )
    workflow = Path(".github/workflows/deploy.yml").read_text(encoding="utf-8")
    assert "github.event.repository.name" not in workflow, (
        "github.event.repository.name is undefined on schedule cron triggers; use GITHUB_REPOSITORY"
    )


def test_language_persistence_gateway_and_localized_yoga_eyebrows():
    gateway = (DIST / "index.html").read_text(encoding="utf-8")
    assert "<noscript><meta http-equiv=\"refresh\"" in gateway
    fr_home = (DIST / "fr/index.html").read_text(encoding="utf-8")
    assert "preferredLang" in fr_home
    fr_yoga = (DIST / "fr/yoga/index.html").read_text(encoding="utf-8")
    assert ">Online<" not in fr_yoga
    assert ">1-on-1 · Paris<" not in fr_yoga


def test_album_lightbox_and_columns_markup():
    album_files = list((DIST / "fr/photographie").glob("*/index.html"))
    assert album_files, "Expected at least one built album page"
    html = album_files[0].read_text(encoding="utf-8")
    assert 'id="lightbox-stage"' in html
    assert 'id="lightbox-img" src=""' not in html
    assert "columns-1 sm:columns-2 gap-8 space-y-8" not in html


def test_optional_iyengar_page_matches_manifest_and_modern_sans_serif():
    manifest = _load_manifest()
    iyengar = manifest.get("iyengar", {})
    has_iyengar = bool(iyengar.get("fr") or iyengar.get("en"))
    fr_iyengar = DIST / "fr/yoga-iyengar/index.html"
    en_iyengar = DIST / "en/iyengar-yoga/index.html"

    if has_iyengar:
        assert fr_iyengar.is_file(), "Expected dist/fr/yoga-iyengar/index.html when iyengar content is present"
        assert en_iyengar.is_file(), "Expected dist/en/iyengar-yoga/index.html when iyengar content is present"
        assert "<script" not in fr_iyengar.read_text(encoding="utf-8")
        assert "<script" not in en_iyengar.read_text(encoding="utf-8")
    else:
        assert not fr_iyengar.exists(), "Unexpected fr/yoga-iyengar page when iyengar content is empty"
        assert not en_iyengar.exists(), "Unexpected en/iyengar-yoga page when iyengar content is empty"

    fr_home = (DIST / "fr/index.html").read_text(encoding="utf-8")
    assert "Cormorant+Garamond" not in fr_home, "Serif font Cormorant Garamond should be replaced by modern sans-serif"
    assert "Plus+Jakarta+Sans" in fr_home


