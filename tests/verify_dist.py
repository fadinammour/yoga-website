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
        "fr/cours-prives/index.html",
        "fr/photographie/index.html",
        "fr/a-propos/index.html",
        "fr/contact/index.html",
        "fr/mentions-legales/index.html",
        "en/index.html",
        "en/yoga/index.html",
        "en/private-classes/index.html",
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
        "fr/cours-prives/index.html",
        "fr/photographie/index.html",
        "fr/a-propos/index.html",
        "fr/mentions-legales/index.html",
        "en/index.html",
        "en/yoga/index.html",
        "en/private-classes/index.html",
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


def test_contact_pages_have_private_form_and_zero_direct_coords():
    forbidden_schemes = ("mailto:", "tel:", "wa.me", "instagram.com")
    manifest = _load_manifest()
    contact = manifest.get("contact", {})
    private_values = [
        contact.get("email", ""),
        contact.get("phoneDisplay", ""),
        contact.get("phoneHref", ""),
        contact.get("whatsappDisplay", ""),
        contact.get("whatsappUrl", ""),
        contact.get("instagramHandle", ""),
        contact.get("instagramUrl", ""),
    ]

    scanned_files = list(DIST.rglob("*.html")) + list(DIST.rglob("*.js"))
    assert scanned_files, "Expected built HTML/JS files in dist/"
    for asset_file in scanned_files:
        text_lower = asset_file.read_text(encoding="utf-8").lower()
        for scheme in forbidden_schemes:
            assert scheme not in text_lower, (
                f"Forbidden personal contact link '{scheme}' found in {asset_file}"
            )
        for val in private_values:
            if val:
                assert val.lower() not in text_lower, (
                    f"Private contact value '{val}' leaked into {asset_file}"
                )

    fr_contact = (DIST / "fr/contact/index.html").read_text(encoding="utf-8")
    en_contact = (DIST / "en/contact/index.html").read_text(encoding="utf-8")

    for label, html in (("fr", fr_contact), ("en", en_contact)):
        assert 'id="contact-form"' in html, f"Missing #contact-form in {label}"
        assert "novalidate" in html, f"Missing novalidate on form in {label}"
        assert 'id="copy-email-btn"' not in html, f"Legacy copy-email-btn still present in {label}"
        assert "<noscript>" in html, f"Missing <noscript> fallback in {label}"

        status_match = re.search(r'<div\b[^>]*id="contact-status"[^>]*>', html)
        assert status_match is not None, f"Missing #contact-status live region in {label}"
        assert "hidden" not in status_match.group(0), (
            f"#contact-status live region should remain mounted (not display:none) in {label}"
        )

        for theme_id in (
            "studio_classes",
            "zoom_classes",
            "private_classes",
            "other",
        ):
            assert f'value="{theme_id}"' in html, f"Missing theme option {theme_id} in {label}"
        assert 'value="photography"' not in html, (
            f"Removed commercial photography theme option still present in {label}"
        )
        assert 'value="workshops"' not in html, (
            f"Removed workshops theme option still present in {label}"
        )

        for level_id in ("beginner", "intermediate", "advanced", "unsure"):
            assert f'value="{level_id}"' in html, f"Missing level option {level_id} in {label}"
        assert 'value="senior"' not in html, f"Removed senior level option still present in {label}"

        assert 'name="email"' in html and 'type="email"' in html
        assert 'name="phone"' in html and 'type="tel"' in html
        assert 'name="website"' in html and 'tabindex="-1"' in html

        phone_input_match = re.search(r'<input\b[^>]*name="phone"[^>]*>', html)
        assert phone_input_match is not None, f"Missing phone input tag in {label}"
        assert "required" not in phone_input_match.group(0), f"Phone input must be optional in {label}"

        email_input_match = re.search(r'<input\b[^>]*name="email"[^>]*>', html)
        assert email_input_match is not None, f"Missing email input tag in {label}"
        assert "required" in email_input_match.group(0), f"Email input must be required in {label}"

        honeypot_match = re.search(r'<input\b[^>]*name="website"[^>]*>', html)
        assert honeypot_match is not None, f"Missing honeypot input tag in {label}"
        hp_tag = honeypot_match.group(0)
        assert 'autocomplete="one-time-code"' in hp_tag, f"Honeypot must resist browser autofill in {label}"
        assert 'data-1p-ignore="true"' in hp_tag, f"Honeypot missing data-1p-ignore in {label}"
        assert 'data-lpignore="true"' in hp_tag, f"Honeypot missing data-lpignore in {label}"
        assert ">Website</label>" not in html, f"Honeypot should not use autofill-attracting Website label in {label}"

    global_css = Path("src/styles/global.css").read_text(encoding="utf-8")
    form_input_block = re.search(r"\.form-input\s*\{[^}]*\}", global_css)
    assert form_input_block is not None, "Missing .form-input rule in src/styles/global.css"
    assert "var(--color-border)" not in form_input_block.group(0), (
        ".form-input resting border must meet WCAG AA 3:1 non-text contrast (not #e3ded4)"
    )
    assert "#77827d" not in global_css, (
        ".form-input::placeholder must meet WCAG AA 4.5:1 contrast (not #77827d)"
    )

    assert re.search(
        r'<option\b[^>]*value="unsure"[^>]*>\s*Je ne sais pas\s*</option>',
        fr_contact,
    )
    assert "Je ne sais pas encore" not in fr_contact
    assert "contraintes médicales" in fr_contact
    assert re.search(
        r'<option\b[^>]*value="unsure"[^>]*>\s*Not sure\s*</option>',
        en_contact,
    )
    assert "Not sure yet" not in en_contact
    assert "medical constraints" in en_contact


def test_header_has_hamburger_icon_and_language_dropdown():
    fr_home = (DIST / "fr/index.html").read_text(encoding="utf-8")
    en_home = (DIST / "en/index.html").read_text(encoding="utf-8")

    for label, html, expected_lang_box in (
        ("fr", fr_home, "Langues"),
        ("en", en_home, "Languages"),
    ):
        assert 'class="lang-dropdown' in html, f"Missing .lang-dropdown in {label}"
        assert re.search(
            rf'<button\b[^>]*popovertarget="lang-menu-desktop"[^>]*>.*?{expected_lang_box}.*?</button>',
            html,
            re.DOTALL,
        ), f"Missing desktop '{expected_lang_box}' popover trigger in {label}"
        assert re.search(
            rf'<button\b[^>]*popovertarget="lang-menu-mobile"[^>]*>.*?{expected_lang_box}.*?</button>',
            html,
            re.DOTALL,
        ), f"Missing mobile '{expected_lang_box}' popover trigger in {label}"
        assert 'id="lang-menu-desktop" popover="auto"' in html, (
            f"Missing desktop language popover='auto' in {label}"
        )
        assert 'id="lang-menu-mobile" popover="auto"' in html, (
            f"Missing mobile language popover='auto' in {label}"
        )
        assert 'hreflang="fr"' in html and "Français" in html
        assert 'hreflang="en"' in html and "English" in html

        mobile_menu = re.search(
            r'<div\b[^>]*class="mobile-nav[^"]*"[^>]*>\s*<button\b[^>]*popovertarget="mobile-nav-popover"[^>]*>(.*?)</button>',
            html,
            re.DOTALL,
        )
        assert mobile_menu is not None, f"Missing mobile-nav popover trigger in {label}"
        assert 'id="mobile-nav-popover" popover="auto"' in html, (
            f"Missing mobile-nav popover='auto' in {label}"
        )
        trigger_html = mobile_menu.group(1)
        assert "<svg" in trigger_html, f"Mobile menu trigger must render an SVG icon in {label}"
        bar_count = len(re.findall(r"<line\b", trigger_html))
        assert bar_count == 3, f"Expected 3 hamburger bars in mobile menu SVG ({label}), found {bar_count}"


def test_yoga_and_home_pages_render_studio_links():
    manifest = _load_manifest()
    studios_by_lang = manifest.get("classes", {}).get("studios", {})
    for lang in ("fr", "en"):
        studios = studios_by_lang.get(lang, [])
        yoga_html = (DIST / f"{lang}/yoga/index.html").read_text(encoding="utf-8")
        home_html = (DIST / f"{lang}/index.html").read_text(encoding="utf-8")
        has_timetable = any(item.get("day") or item.get("time") for item in studios)

        if studios and not has_timetable:
            assert 'class="studio-card' in yoga_html, (
                f"Expected studio-card directory layout in {lang}/yoga/index.html"
            )
            assert ">—<" not in yoga_html, (
                f"Directory studio cards should not display empty timetable dashes in {lang}/yoga/index.html"
            )

        for item in studios:
            url = item.get("url", "")
            if url:
                assert f'href="{url}"' in yoga_html, (
                    f"Missing studio link {url} in {lang}/yoga/index.html"
                )
        for item in studios[:3]:
            url = item.get("url", "")
            if url:
                assert f'href="{url}"' in home_html, (
                    f"Missing studio link {url} in {lang}/index.html"
                )


def test_zoom_and_private_flagship_hierarchy_and_preselected_ctas():
    manifest = _load_manifest()
    for lang, private_path in (("fr", "/fr/cours-prives/"), ("en", "/en/private-classes/")):
        home_html = (DIST / f"{lang}/index.html").read_text(encoding="utf-8")
        yoga_html = (DIST / f"{lang}/yoga/index.html").read_text(encoding="utf-8")

        assert "?theme=zoom_classes" in home_html, f"Missing preselected Zoom CTA in {lang}/home"
        assert private_path in home_html, f"Missing private classes link in {lang}/home"
        assert "surface-elevated" in home_html, f"Missing .surface-elevated flagship card in {lang}/home"

        assert "?theme=zoom_classes" in yoga_html, f"Missing preselected Zoom CTA in {lang}/yoga"
        assert "?theme=private_classes" in yoga_html, f"Missing preselected Private CTA in {lang}/yoga"
        assert "surface-elevated" in yoga_html, f"Missing .surface-elevated flagship card in {lang}/yoga"

        studios = manifest.get("classes", {}).get("studios", {}).get(lang, [])
        first_studio_urls = [s.get("url") for s in studios if s.get("url")]
        if first_studio_urls:
            studio_url = first_studio_urls[0]
            assert home_html.index("?theme=zoom_classes") < home_html.index(studio_url)
            assert home_html.index(private_path) < home_html.index(studio_url)
            assert yoga_html.index("?theme=zoom_classes") < yoga_html.index(studio_url)
            assert yoga_html.index("?theme=private_classes") < yoga_html.index(studio_url)

    fr_home = (DIST / "fr/index.html").read_text(encoding="utf-8")
    assert 'content="#FAF9F5"' in fr_home, "Expected updated Pierre & Mousse theme-color #FAF9F5"


def test_private_classes_page_content_links_and_constraints():
    fr_private = (DIST / "fr/cours-prives/index.html").read_text(encoding="utf-8")
    en_private = (DIST / "en/private-classes/index.html").read_text(encoding="utf-8")

    for label, html in (("fr/cours-prives", fr_private), ("en/private-classes", en_private)):
        assert "?theme=private_classes" in html, f"Missing private_classes contact CTA in {label}"
        assert "Zoom" in html, f"Expected Zoom private format in {label}"
        assert "/fr/cours-prives/" in html and "/en/private-classes/" in html, (
            f"Missing bilingual hreflang counterparts in {label}"
        )
        assert "<ol " in html and ">01<" in html and ">03<" in html, (
            f"Expected 3-step getting-started flow in {label}"
        )

    assert "gratuit" not in fr_private.lower(), "FR private classes page must not advertise a free first class"
    assert "free" not in en_private.lower(), "EN private classes page must not advertise a free first class"

    fr_home = (DIST / "fr/index.html").read_text(encoding="utf-8")
    en_home = (DIST / "en/index.html").read_text(encoding="utf-8")
    for label, html, private_path, gallery_path in (
        ("fr", fr_home, "/fr/cours-prives/", "/fr/photographie/"),
        ("en", en_home, "/en/private-classes/", "/en/photography/"),
    ):
        header_nav = re.search(r'<nav aria-label="Navigation"[^>]*>(.*?)</nav>', html, re.DOTALL)
        assert header_nav is not None, f"Missing desktop header nav in {label}"
        assert private_path in header_nav.group(1), f"Header nav should link to {private_path} in {label}"
        assert gallery_path not in header_nav.group(1), f"Header nav should keep 5 links without {gallery_path} in {label}"

        footer_match = re.search(r"<footer\b[^>]*>(.*?)</footer>", html, re.DOTALL)
        assert footer_match is not None and gallery_path in footer_match.group(1), (
            f"Footer should keep {gallery_path} accessible in {label}"
        )

    fr_yoga = (DIST / "fr/yoga/index.html").read_text(encoding="utf-8")
    en_yoga = (DIST / "en/yoga/index.html").read_text(encoding="utf-8")
    assert "/fr/cours-prives/" in fr_yoga, "FR yoga page should link to /fr/cours-prives/"
    assert "/en/private-classes/" in en_yoga, "EN yoga page should link to /en/private-classes/"
