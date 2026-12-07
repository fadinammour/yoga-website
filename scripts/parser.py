"""Forgiving pure-Python parsers for the single-doc bilingual Google Drive CMS."""

from __future__ import annotations

import re
import unicodedata
from typing import Any

from scripts.models import ContactInfo, LocalizedList, LocalizedText, StudioClass

_EN_DIVIDER_RE = re.compile(r"(?im)^\s*===\s*EN\s*===\s*$")
_SECTION_HEADER_RE = re.compile(r"^\s*\[([^\]]+)\]\s*$")
_LEADING_INDEX_RE = re.compile(r"^\s*\d+[\s._-]+")
_TITLE_PREFIX_RE = re.compile(r"(?i)^(?:titre|title)\s*:\s*")

_SECTION_ALIASES: dict[str, str] = {
    "SITE_TITLE": "site_title",
    "TITRE": "site_title",
    "TITLE": "site_title",
    "TAGLINE": "tagline",
    "SOUS_TITRE": "tagline",
    "SUBTITLE": "tagline",
    "BIO": "bio",
    "ABOUT": "bio",
    "A_PROPOS": "bio",
    "YOGA_IYENGAR": "iyengar",
    "IYENGAR": "iyengar",
    "IYENGAR_YOGA": "iyengar",
    "COURS_STUDIOS": "studios",
    "STUDIO_CLASSES": "studios",
    "STUDIOS": "studios",
    "COURS_ZOOM": "zoom",
    "ZOOM_CLASSES": "zoom",
    "ZOOM": "zoom",
    "COURS_PRIVES": "private",
    "PRIVATE_CLASSES": "private",
    "PRIVATE": "private",
    "CONTACT": "contact",
    "MENTIONS_LEGALES": "legal",
    "LEGAL": "legal",
}


def _clean_text(raw: str) -> str:
    return raw.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")


def _ascii_key(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    ascii_only = normalized.encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^A-Za-z0-9]+", "_", ascii_only).strip("_").upper()


def slugify_album_folder(folder_name: str) -> tuple[str, str]:
    """Derive (ascii-kebab-slug, readable_title) from a Drive folder name."""
    stripped = _LEADING_INDEX_RE.sub("", folder_name.strip()) or folder_name.strip()
    default_title = re.sub(r"[_-]+", " ", stripped).strip()
    default_title = re.sub(r"\s+", " ", default_title)

    normalized = unicodedata.normalize("NFKD", stripped)
    ascii_only = normalized.encode("ascii", "ignore").decode("ascii").lower()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_only).strip("-")
    return (slug or "album", default_title or "Album")


def disambiguate_slug(base_slug: str, seen: set[str]) -> str:
    """Ensure album slugs stay unique by appending -2, -3, ... on collision."""
    if base_slug not in seen:
        seen.add(base_slug)
        return base_slug
    index = 2
    while f"{base_slug}-{index}" in seen:
        index += 1
    candidate = f"{base_slug}-{index}"
    seen.add(candidate)
    return candidate


def parse_photo_caption(raw: str | None) -> LocalizedText:
    """Split bilingual photo caption ('FR | EN' or 'FR // EN') with FR fallback."""
    if not raw:
        return LocalizedText(fr="", en="")
    text = _clean_text(raw).strip()
    if not text:
        return LocalizedText(fr="", en="")

    for sep in (" | ", " // "):
        if sep in text:
            left, right = text.split(sep, 1)
            fr = left.strip()
            en = right.strip() or fr
            return LocalizedText(fr=fr, en=en)

    return LocalizedText(fr=text, en=text)


def _split_paragraphs(block: str) -> list[str]:
    return [line.strip() for line in block.split("\n") if line.strip()]


def _extract_captions_block(text: str) -> tuple[str, dict[str, LocalizedText]]:
    """Remove optional [CAPTIONS]/[LEGENDES] sections and return filename->caption map."""
    kept_lines: list[str] = []
    captions: dict[str, LocalizedText] = {}
    in_captions = False

    for line in text.split("\n"):
        header_match = _SECTION_HEADER_RE.match(line)
        if header_match:
            key = _ascii_key(header_match.group(1))
            if key in {"CAPTIONS", "LEGENDES", "CAPTION", "LEGENDE"}:
                in_captions = True
                continue
            in_captions = False

        if in_captions:
            stripped = line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            if ":" in stripped:
                filename, caption_raw = stripped.split(":", 1)
                fname_key = filename.strip().lower()
                if fname_key:
                    captions[fname_key] = parse_photo_caption(caption_raw)
        else:
            kept_lines.append(line)

    return "\n".join(kept_lines), captions


def _parse_single_album_lang_block(block: str) -> tuple[str, list[str]]:
    lines = block.split("\n")
    title = ""
    rest_start = len(lines)
    for idx, line in enumerate(lines):
        stripped = line.strip()
        if stripped:
            title = _TITLE_PREFIX_RE.sub("", stripped).strip()
            rest_start = idx + 1
            break
    paragraphs = _split_paragraphs("\n".join(lines[rest_start:]))
    return title, paragraphs


def parse_album_description(
    raw_text: str, default_title: str
) -> tuple[LocalizedText, LocalizedList, dict[str, LocalizedText]]:
    """Parse an album's description Doc/txt into (title, paragraphs, caption_overrides)."""
    cleaned = _clean_text(raw_text).strip()
    if not cleaned:
        return (
            LocalizedText(fr=default_title, en=default_title),
            LocalizedList(fr=[], en=[]),
            {},
        )

    parts = _EN_DIVIDER_RE.split(cleaned, maxsplit=1)
    fr_raw = parts[0]
    en_raw = parts[1] if len(parts) > 1 else ""

    fr_body, captions_fr = _extract_captions_block(fr_raw)
    en_body, captions_en = _extract_captions_block(en_raw)
    captions = {**captions_fr, **captions_en}

    fr_title, fr_paragraphs = _parse_single_album_lang_block(fr_body)
    en_title, en_paragraphs = _parse_single_album_lang_block(en_body)

    final_fr_title = fr_title or default_title
    final_en_title = en_title or final_fr_title
    final_en_paragraphs = en_paragraphs if en_paragraphs else list(fr_paragraphs)

    return (
        LocalizedText(fr=final_fr_title, en=final_en_title),
        LocalizedList(fr=fr_paragraphs, en=final_en_paragraphs),
        captions,
    )


def _split_sections(block: str) -> dict[str, str]:
    sections: dict[str, list[str]] = {}
    current_key: str | None = None

    for line in block.split("\n"):
        match = _SECTION_HEADER_RE.match(line)
        if match:
            canonical = _SECTION_ALIASES.get(_ascii_key(match.group(1)))
            current_key = canonical
            if canonical and canonical not in sections:
                sections[canonical] = []
            continue
        if current_key is not None:
            sections[current_key].append(line)

    return {key: "\n".join(lines).strip() for key, lines in sections.items()}


def _normalize_http_url(value: str) -> str:
    from urllib.parse import urlparse

    cleaned = value.strip()
    if not cleaned:
        return ""
    if "://" in cleaned:
        parsed = urlparse(cleaned)
        if parsed.scheme.lower() in {"http", "https"} and parsed.netloc:
            return cleaned
        return ""
    if ":" in cleaned.split("/", 1)[0]:
        # Reject non-http schemes like javascript:, data:, mailto:
        return ""
    candidate = f"https://{cleaned}"
    parsed = urlparse(candidate)
    if parsed.netloc and "." in parsed.netloc:
        return candidate
    return ""


def _parse_studios(block: str) -> list[StudioClass]:
    classes: list[StudioClass] = []
    for raw_line in block.split("\n"):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) >= 3:
            classes.append(
                StudioClass(
                    day=parts[0],
                    time=parts[1],
                    studio=parts[2],
                    address=parts[3] if len(parts) >= 4 else "",
                    url=_normalize_http_url(parts[4]) if len(parts) >= 5 else "",
                )
            )
        else:
            classes.append(StudioClass(day="", time="", studio=line))
    return classes


def _normalize_instagram(value: str) -> tuple[str, str]:
    from urllib.parse import urlparse

    cleaned = value.strip()
    if not cleaned:
        return "", ""
    lower = cleaned.lower()
    if lower.startswith(("http://", "https://")) or "instagram.com/" in lower:
        url_str = cleaned if lower.startswith(("http://", "https://")) else f"https://{cleaned}"
        parsed = urlparse(url_str)
        segments = [seg for seg in parsed.path.split("/") if seg]
        handle = segments[0].lstrip("@") if segments else ""
        if handle:
            return f"@{handle}", f"https://instagram.com/{handle}"
        return cleaned, url_str
    handle = cleaned.lstrip("@").split("?", 1)[0].strip("/")
    return (f"@{handle}", f"https://instagram.com/{handle}") if handle else ("", "")


def _digits_only(value: str) -> str:
    return re.sub(r"[^\d]", "", value)


def _normalize_phone_href(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        return ""
    digits = _digits_only(cleaned)
    if not digits:
        return ""
    prefix = "+" if cleaned.startswith("+") else ""
    return f"tel:{prefix}{digits}"


def _normalize_whatsapp_url(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        return ""
    if cleaned.startswith(("http://", "https://")):
        return cleaned
    digits = _digits_only(cleaned)
    return f"https://wa.me/{digits}" if digits else ""


def _parse_contact(fr_block: str, en_block: str) -> ContactInfo | None:
    if not fr_block.strip() and not en_block.strip():
        return None

    def extract(block: str) -> tuple[dict[str, str], list[str]]:
        kv: dict[str, str] = {}
        notes: list[str] = []
        for raw_line in block.split("\n"):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if ":" in line:
                k, v = line.split(":", 1)
                key = _ascii_key(k)
                val = v.strip()
                if key in {
                    "EMAIL",
                    "E_MAIL",
                    "MAIL",
                    "INSTAGRAM",
                    "IG",
                    "WHATSAPP",
                    "PHONE",
                    "TEL",
                    "TELEPHONE",
                    "LOCATION",
                    "LIEU",
                    "ADRESSE",
                    "NOTE",
                }:
                    if key == "NOTE":
                        if val:
                            notes.append(val)
                    else:
                        kv[key] = val
                    continue
            notes.append(line)
        return kv, notes

    fr_kv, fr_notes = extract(fr_block)
    en_kv, en_notes = extract(en_block)

    email = fr_kv.get("EMAIL") or fr_kv.get("E_MAIL") or fr_kv.get("MAIL") or en_kv.get("EMAIL", "")
    ig_raw = fr_kv.get("INSTAGRAM") or fr_kv.get("IG") or en_kv.get("INSTAGRAM", "")
    ig_handle, ig_url = _normalize_instagram(ig_raw)

    wa_raw = fr_kv.get("WHATSAPP") or en_kv.get("WHATSAPP", "")
    wa_url = _normalize_whatsapp_url(wa_raw)
    wa_display = wa_raw if wa_raw and not wa_raw.startswith("http") else ""

    phone_raw = (
        fr_kv.get("PHONE")
        or fr_kv.get("TEL")
        or fr_kv.get("TELEPHONE")
        or en_kv.get("PHONE", "")
    )
    phone_href = _normalize_phone_href(phone_raw)

    loc_fr = fr_kv.get("LOCATION") or fr_kv.get("LIEU") or fr_kv.get("ADRESSE") or "Paris, France"
    loc_en = en_kv.get("LOCATION") or en_kv.get("LIEU") or en_kv.get("ADRESSE") or loc_fr

    final_en_notes = en_notes if en_notes else list(fr_notes)

    return ContactInfo(
        email=email,
        instagram_handle=ig_handle,
        instagram_url=ig_url,
        whatsapp_display=wa_display,
        whatsapp_url=wa_url,
        phone_display=phone_raw,
        phone_href=phone_href,
        location=LocalizedText(fr=loc_fr, en=loc_en),
        note=LocalizedList(fr=fr_notes, en=final_en_notes),
    )


def parse_infos_site(raw_text: str) -> dict[str, Any]:
    """Parse Infos_Site single Google Doc into partial structured bilingual fields."""
    cleaned = _clean_text(raw_text).strip()
    if not cleaned:
        return {}

    parts = _EN_DIVIDER_RE.split(cleaned, maxsplit=1)
    fr_sections = _split_sections(parts[0])
    en_sections = _split_sections(parts[1]) if len(parts) > 1 else {}

    result: dict[str, Any] = {}

    if fr_sections.get("site_title") or en_sections.get("site_title"):
        fr_val = " ".join(_split_paragraphs(fr_sections.get("site_title", "")))
        en_val = " ".join(_split_paragraphs(en_sections.get("site_title", ""))) or fr_val
        if fr_val or en_val:
            result["site_title"] = LocalizedText(fr=fr_val or en_val, en=en_val)

    if fr_sections.get("tagline") or en_sections.get("tagline"):
        fr_val = " ".join(_split_paragraphs(fr_sections.get("tagline", "")))
        en_val = " ".join(_split_paragraphs(en_sections.get("tagline", ""))) or fr_val
        if fr_val or en_val:
            result["tagline"] = LocalizedText(fr=fr_val or en_val, en=en_val)

    for key in ("bio", "iyengar", "zoom", "private", "legal"):
        fr_list = _split_paragraphs(fr_sections.get(key, ""))
        en_list = _split_paragraphs(en_sections.get(key, ""))
        if fr_list or en_list:
            final_fr = fr_list if fr_list else list(en_list)
            final_en = en_list if en_list else list(final_fr)
            result[key] = LocalizedList(fr=final_fr, en=final_en)

    studios_fr = _parse_studios(fr_sections.get("studios", ""))
    studios_en = _parse_studios(en_sections.get("studios", ""))
    if studios_fr or studios_en:
        final_studios_fr = studios_fr if studios_fr else list(studios_en)
        final_studios_en = studios_en if studios_en else list(final_studios_fr)
        result["studios_fr"] = final_studios_fr
        result["studios_en"] = final_studios_en

    contact = _parse_contact(
        fr_sections.get("contact", ""), en_sections.get("contact", "")
    )
    if contact is not None:
        result["contact"] = contact

    return result
