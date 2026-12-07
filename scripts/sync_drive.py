"""Sync Google Drive CMS content & optimize photos into Astro's manifest + media dir."""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

from scripts.drive_client import (
    AppsScriptDriveSource,
    DriveItem,
    DriveSource,
    GDriveCLISource,
    GoogleServiceAccountSource,
)
from scripts.image_processor import (
    ImageProcessingError,
    generate_placeholder_image,
    process_image,
)
from scripts.models import (
    Album,
    ClassesSection,
    ContactInfo,
    LocalizedList,
    LocalizedText,
    ProcessedImage,
    SiteContent,
    SiteMeta,
)
from scripts.parser import (
    disambiguate_slug,
    parse_album_description,
    parse_infos_site,
    slugify_album_folder,
)

FOLDER_MIME = "application/vnd.google-apps.folder"
GDOC_MIME = "application/vnd.google-apps.document"
IMAGE_MIMES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}


@dataclass(frozen=True)
class _SamplePhotoSpec:
    photo_id: str
    filename: str
    label: str
    sublabel: str
    caption: LocalizedText
    width: int
    height: int


_SAMPLE_ALBUM_PHOTOS: tuple[_SamplePhotoSpec, ...] = (
    _SamplePhotoSpec(
        photo_id="sample-photo-1",
        filename="01_morning_light.webp",
        label="Lumière Matinale · I",
        sublabel="Albums / 01_Lumiere_Matinale",
        caption=LocalizedText(
            fr="Premiers rayons sur le parquet",
            en="First light across the studio floor",
        ),
        width=1600,
        height=1067,
    ),
    _SamplePhotoSpec(
        photo_id="sample-photo-2",
        filename="02_stillness.webp",
        label="Lumière Matinale · II",
        sublabel="Add your own photos in Google Drive",
        caption=LocalizedText(
            fr="Silence avant la pratique",
            en="Stillness before practice",
        ),
        width=1067,
        height=1400,
    ),
    _SamplePhotoSpec(
        photo_id="sample-photo-3",
        filename="03_breath.webp",
        label="Lumière Matinale · III",
        sublabel="Captions editable in the album description Doc",
        caption=LocalizedText(
            fr="Respiration et présence",
            en="Breath and presence",
        ),
        width=1200,
        height=1200,
    ),
    _SamplePhotoSpec(
        photo_id="sample-photo-4",
        filename="04_paris_courtyard.webp",
        label="Lumière Matinale · IV",
        sublabel="Automatic WebP optimization via Pillow",
        caption=LocalizedText(
            fr="Cour calme au cœur de Paris",
            en="Quiet courtyard in the heart of Paris",
        ),
        width=1600,
        height=1067,
    ),
)


def _is_image_item(item: DriveItem) -> bool:
    if item.mime_type.lower() in IMAGE_MIMES:
        return True
    return Path(item.name).suffix.lower() in IMAGE_EXTENSIONS


def _is_text_or_doc(item: DriveItem, stem: str) -> bool:
    name_lower = item.name.strip().lower()
    stem_lower = stem.lower()
    if item.mime_type == GDOC_MIME and name_lower == stem_lower:
        return True
    return name_lower in {stem_lower, f"{stem_lower}.txt", f"{stem_lower}.md"}


def _read_text_item(source: DriveSource, item: DriveItem) -> str:
    if item.mime_type == GDOC_MIME:
        return source.export_doc_text(item.id)
    return source.download_file(item.id).decode("utf-8", errors="replace")


def _safe_file_stem(identifier: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "-", identifier).strip("-")
    return cleaned or "img"


def _pick_cover_photo_id(photos: list[ProcessedImage]) -> str | None:
    if not photos:
        return None
    for photo in photos:
        lower = photo.filename.lower()
        if lower.startswith("00_cover") or lower.startswith("cover."):
            return photo.id
    return photos[0].id


def _prepare_media_dir(out_media: Path, clean: bool) -> None:
    if clean and out_media.exists():
        shutil.rmtree(out_media)
    out_media.mkdir(parents=True, exist_ok=True)


def _write_manifest(content: SiteContent, out_data: Path) -> None:
    out_data.parent.mkdir(parents=True, exist_ok=True)
    out_data.write_text(
        json.dumps(content.to_dict(), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def _load_sample_baseline(sample_fallback_path: Path) -> SiteContent:
    raw = json.loads(sample_fallback_path.read_text(encoding="utf-8"))
    return SiteContent.from_dict(raw)


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _sync_infos_site(source: DriveSource, root_items: list[DriveItem]) -> dict:
    infos_item = next(
        (item for item in root_items if _is_text_or_doc(item, "Infos_Site")),
        None,
    )
    if infos_item is None:
        print(
            "[sync_drive] Warning: Infos_Site document not found in root folder; using fallback text.",
            file=sys.stderr,
        )
        return {}
    return parse_infos_site(_read_text_item(source, infos_item))


def _sync_root_images(
    source: DriveSource, root_items: list[DriveItem], out_media: Path
) -> tuple[ProcessedImage | None, ProcessedImage | None]:
    images: dict[str, ProcessedImage | None] = {"hero": None, "portrait": None}
    for item in sorted(root_items, key=lambda x: x.name.lower()):
        if not _is_image_item(item):
            continue
        stem_lower = Path(item.name).stem.lower()
        if stem_lower not in images or images[stem_lower] is not None:
            continue
        try:
            images[stem_lower] = process_image(
                raw_bytes=source.download_file(item.id),
                output_dir=out_media / "site",
                file_stem=stem_lower,
                url_prefix="media/site",
                photo_id=item.id,
                filename=item.name,
                caption=LocalizedText(fr="", en=""),
            )
        except ImageProcessingError as exc:
            print(
                f"[sync_drive] Warning: skipping root image '{item.name}': {exc}",
                file=sys.stderr,
            )
    return images["hero"], images["portrait"]


def _resolve_photo_caption(
    filename: str, position: int, caption_overrides: dict[str, LocalizedText]
) -> LocalizedText:
    fname_key = filename.strip().lower()
    stem_key = Path(filename).stem.strip().lower()
    return (
        caption_overrides.get(fname_key)
        or caption_overrides.get(stem_key)
        or caption_overrides.get(str(position))
        or LocalizedText(fr="", en="")
    )


def _sync_album(
    source: DriveSource,
    folder: DriveItem,
    slug: str,
    default_title: str,
    out_media: Path,
) -> Album:
    children = source.list_children(folder.id)
    desc_item = next(
        (item for item in children if _is_text_or_doc(item, "description")),
        None,
    )
    if desc_item is not None:
        title, desc_paragraphs, caption_overrides = parse_album_description(
            _read_text_item(source, desc_item), default_title
        )
    else:
        title = LocalizedText(fr=default_title, en=default_title)
        desc_paragraphs = LocalizedList(fr=[], en=[])
        caption_overrides = {}

    image_items = sorted(
        (item for item in children if _is_image_item(item)),
        key=lambda x: x.name.lower(),
    )
    processed_photos: list[ProcessedImage] = []
    for position, img_item in enumerate(image_items, start=1):
        caption = _resolve_photo_caption(img_item.name, position, caption_overrides)
        try:
            processed_photos.append(
                process_image(
                    raw_bytes=source.download_file(img_item.id),
                    output_dir=out_media / slug,
                    file_stem=_safe_file_stem(img_item.id),
                    url_prefix=f"media/{slug}",
                    photo_id=img_item.id,
                    filename=img_item.name,
                    caption=caption,
                )
            )
        except ImageProcessingError as exc:
            print(
                f"[sync_drive] Warning: skipping corrupt/unreadable image '{img_item.name}' "
                f"in album '{folder.name}': {exc}",
                file=sys.stderr,
            )

    return Album(
        id=folder.id,
        folder_name=folder.name,
        slug=slug,
        title=title,
        description=desc_paragraphs,
        cover_photo_id=_pick_cover_photo_id(processed_photos),
        photos=processed_photos,
    )


def _sync_albums(
    source: DriveSource, root_items: list[DriveItem], out_media: Path
) -> list[Album]:
    albums_folder = next(
        (
            item
            for item in root_items
            if item.mime_type == FOLDER_MIME and item.name.strip().lower() == "albums"
        ),
        None,
    )
    if albums_folder is None:
        print(
            "[sync_drive] Warning: Albums folder not found in root folder; no albums synced.",
            file=sys.stderr,
        )
        return []

    album_folders = sorted(
        (
            item
            for item in source.list_children(albums_folder.id)
            if item.mime_type == FOLDER_MIME
        ),
        key=lambda x: x.name.lower(),
    )
    albums: list[Album] = []
    seen_slugs: set[str] = set()
    for folder in album_folders:
        base_slug, default_title = slugify_album_folder(folder.name)
        slug = disambiguate_slug(base_slug, seen_slugs)
        albums.append(_sync_album(source, folder, slug, default_title, out_media))
    return albums


def _assemble_site_content(
    parsed_infos: dict,
    baseline: SiteContent,
    hero_image: ProcessedImage | None,
    portrait_image: ProcessedImage | None,
    albums: list[Album],
    source_label: str,
) -> SiteContent:
    site_meta = SiteMeta(
        title=parsed_infos.get("site_title", baseline.site.title),
        tagline=parsed_infos.get("tagline", baseline.site.tagline),
        hero_image=hero_image,
        portrait_image=portrait_image,
    )

    if not parsed_infos:
        # Infos_Site is completely empty -> fall back to full sample text
        bio = baseline.bio
        iyengar = baseline.iyengar
        classes = baseline.classes
        contact = baseline.contact
        legal = baseline.legal
    else:
        # Infos_Site has real content -> never inject fake sample schedules or contact info
        empty_list = LocalizedList(fr=[], en=[])
        bio = parsed_infos.get("bio", empty_list)
        iyengar = parsed_infos.get("iyengar", empty_list)
        classes = ClassesSection(
            studios_fr=parsed_infos.get("studios_fr", []),
            studios_en=parsed_infos.get("studios_en", []),
            zoom=parsed_infos.get("zoom", empty_list),
            private=parsed_infos.get("private", empty_list),
        )
        contact = parsed_infos.get("contact", ContactInfo())
        legal = parsed_infos.get("legal", baseline.legal)

    return SiteContent(
        generated_at=_utc_now_iso(),
        source=source_label,
        site=site_meta,
        bio=bio,
        iyengar=iyengar,
        classes=classes,
        contact=contact,
        legal=legal,
        albums=albums,
    )


def sync_from_source(
    source: DriveSource,
    root_folder_id: str,
    out_data: Path,
    out_media: Path,
    sample_fallback_path: Path,
    source_label: str,
    clean: bool = False,
) -> SiteContent:
    """Pull Infos_Site, optional root hero/portrait, and Albums from a DriveSource."""
    baseline = _load_sample_baseline(sample_fallback_path)
    _prepare_media_dir(out_media, clean=clean)

    root_items = source.list_children(root_folder_id)
    parsed_infos = _sync_infos_site(source, root_items)
    hero_image, portrait_image = _sync_root_images(source, root_items, out_media)
    albums = _sync_albums(source, root_items, out_media)

    content = _assemble_site_content(
        parsed_infos=parsed_infos,
        baseline=baseline,
        hero_image=hero_image,
        portrait_image=portrait_image,
        albums=albums,
        source_label=source_label,
    )
    _write_manifest(content, out_data)
    return content


def sync_sample(
    sample_fallback_path: Path,
    out_data: Path,
    out_media: Path,
    clean: bool = False,
) -> SiteContent:
    """Build a complete offline preview using sample text and editorial filler WebP images."""
    baseline = _load_sample_baseline(sample_fallback_path)
    _prepare_media_dir(out_media, clean=clean)

    hero_image = generate_placeholder_image(
        output_dir=out_media / "site",
        file_stem="hero",
        url_prefix="media/site",
        photo_id="sample-hero",
        filename="hero.webp",
        label="Hero Photograph",
        sublabel="Drop hero.jpg in Yoga_Site_CMS/",
        caption=LocalizedText(
            fr="Lumière du matin à Paris",
            en="Morning light in Paris",
        ),
        width=1600,
        height=1067,
    )
    portrait_image = generate_placeholder_image(
        output_dir=out_media / "site",
        file_stem="portrait",
        url_prefix="media/site",
        photo_id="sample-portrait",
        filename="portrait.webp",
        label="Teacher Portrait",
        sublabel="Drop portrait.jpg in Yoga_Site_CMS/",
        caption=LocalizedText(
            fr="Portrait — Paris",
            en="Portrait — Paris",
        ),
        width=900,
        height=1125,
    )

    sample_slug = baseline.albums[0].slug if baseline.albums else "lumiere-matinale"
    sample_photos = [
        generate_placeholder_image(
            output_dir=out_media / sample_slug,
            file_stem=spec.photo_id,
            url_prefix=f"media/{sample_slug}",
            photo_id=spec.photo_id,
            filename=spec.filename,
            label=spec.label,
            sublabel=spec.sublabel,
            caption=spec.caption,
            width=spec.width,
            height=spec.height,
        )
        for spec in _SAMPLE_ALBUM_PHOTOS
    ]

    albums: list[Album] = []
    if baseline.albums:
        first = baseline.albums[0]
        albums.append(
            Album(
                id=first.id,
                folder_name=first.folder_name,
                slug=first.slug,
                title=first.title,
                description=first.description,
                cover_photo_id=sample_photos[0].id,
                photos=sample_photos,
            )
        )

    content = SiteContent(
        generated_at=_utc_now_iso(),
        source="sample",
        site=SiteMeta(
            title=baseline.site.title,
            tagline=baseline.site.tagline,
            hero_image=hero_image,
            portrait_image=portrait_image,
        ),
        bio=baseline.bio,
        iyengar=baseline.iyengar,
        classes=baseline.classes,
        contact=baseline.contact,
        legal=baseline.legal,
        albums=albums,
    )
    _write_manifest(content, out_data)
    return content


def _build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Sync Yoga_Site_CMS Google Drive content into Astro static data & WebP media."
    )
    parser.add_argument(
        "--mode",
        choices=("service-account", "apps-script", "gdrive-cli", "sample"),
        default="service-account",
        help="Content source mode (default: service-account).",
    )
    parser.add_argument(
        "--folder-id",
        default=os.environ.get("GOOGLE_DRIVE_ROOT_FOLDER_ID", ""),
        help="Google Drive root folder ID (or set GOOGLE_DRIVE_ROOT_FOLDER_ID).",
    )
    parser.add_argument(
        "--out-data",
        type=Path,
        default=Path("src/data/site-content.json"),
        help="Output manifest JSON path.",
    )
    parser.add_argument(
        "--out-media",
        type=Path,
        default=Path("public/media"),
        help="Output optimized WebP media directory.",
    )
    parser.add_argument(
        "--sample-fallback",
        type=Path,
        default=Path("src/data/sample-content.json"),
        help="Committed sample content fallback JSON.",
    )
    parser.add_argument(
        "--clean",
        action="store_true",
        help="Remove existing files in --out-media before syncing.",
    )
    return parser


def _create_drive_source(mode: str) -> DriveSource | None:
    if mode == "service-account":
        creds_raw = os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON", "").strip()
        if not creds_raw:
            print(
                "[sync_drive] Error: GOOGLE_SERVICE_ACCOUNT_JSON environment variable is required "
                "for --mode service-account.",
                file=sys.stderr,
            )
            return None
        return GoogleServiceAccountSource(creds_raw)

    if mode == "apps-script":
        script_url = os.environ.get("GOOGLE_APPS_SCRIPT_URL", "").strip()
        script_token = os.environ.get("GOOGLE_APPS_SCRIPT_TOKEN", "").strip()
        if not script_url or not script_token:
            print(
                "[sync_drive] Error: GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_TOKEN "
                "environment variables are required for --mode apps-script.",
                file=sys.stderr,
            )
            return None
        return AppsScriptDriveSource(endpoint_url=script_url, token=script_token)

    return GDriveCLISource()


def main(argv: list[str] | None = None) -> int:
    args = _build_arg_parser().parse_args(argv)

    if args.mode == "sample":
        content = sync_sample(
            sample_fallback_path=args.sample_fallback,
            out_data=args.out_data,
            out_media=args.out_media,
            clean=args.clean,
        )
        print(
            f"[sync_drive] Generated sample manifest ({len(content.albums)} album(s)) -> {args.out_data}"
        )
        return 0

    folder_id = args.folder_id.strip()
    if not folder_id:
        print(
            "[sync_drive] Error: GOOGLE_DRIVE_ROOT_FOLDER_ID (or --folder-id) is required.",
            file=sys.stderr,
        )
        return 1

    source = _create_drive_source(args.mode)
    if source is None:
        return 1

    content = sync_from_source(
        source=source,
        root_folder_id=folder_id,
        out_data=args.out_data,
        out_media=args.out_media,
        sample_fallback_path=args.sample_fallback,
        source_label=args.mode,
        clean=args.clean,
    )
    total_photos = sum(len(a.photos) for a in content.albums)
    print(
        f"[sync_drive] Synced {len(content.albums)} album(s) and {total_photos} photo(s) "
        f"via {args.mode} -> {args.out_data}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
