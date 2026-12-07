"""Pillow (+ optional pillow-heif) image optimization and editorial placeholder generator."""

from __future__ import annotations

import io
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps, UnidentifiedImageError

from scripts.models import ImageVariant, LocalizedText, ProcessedImage

TARGET_WIDTHS: tuple[int, ...] = (480, 960, 1600)
WEBP_QUALITY: int = 82
CANVAS_BG_RGB: tuple[int, int, int] = (252, 251, 248)  # #FCFBF8
PLACEHOLDER_SURFACE_RGB: tuple[int, int, int] = (244, 241, 234)  # #F4F1EA
PLACEHOLDER_BORDER_RGB: tuple[int, int, int] = (227, 222, 212)  # #E3DED4
PLACEHOLDER_INK_RGB: tuple[int, int, int] = (30, 36, 34)  # #1E2422
PLACEHOLDER_MUTED_RGB: tuple[int, int, int] = (82, 92, 88)  # #525C58

_HEIF_REGISTERED: bool | None = None


class ImageProcessingError(Exception):
    """Raised when an input binary cannot be decoded or encoded cleanly."""


def register_heif_support() -> bool:
    """Register pillow-heif opener once if installed so iPhone HEIC/HEIF decodes."""
    global _HEIF_REGISTERED
    if _HEIF_REGISTERED is not None:
        return _HEIF_REGISTERED
    try:
        import pillow_heif

        pillow_heif.register_heif_opener()
        _HEIF_REGISTERED = True
    except ImportError:
        _HEIF_REGISTERED = False
    return _HEIF_REGISTERED


def _to_rgb(img: Image.Image) -> Image.Image:
    if img.mode == "RGB":
        return img
    if img.mode in ("RGBA", "LA") or (
        img.mode == "P" and "transparency" in img.info
    ):
        rgba = img.convert("RGBA")
        background = Image.new("RGB", rgba.size, CANVAS_BG_RGB)
        background.paste(rgba, mask=rgba.getchannel("A"))
        return background
    return img.convert("RGB")


def _compute_target_widths(original_width: int) -> list[int]:
    widths = [w for w in TARGET_WIDTHS if w < original_width]
    if original_width in TARGET_WIDTHS:
        widths.append(original_width)
    elif original_width < TARGET_WIDTHS[0]:
        widths = [original_width]
    elif original_width < TARGET_WIDTHS[-1] and original_width not in widths:
        widths.append(original_width)
    return sorted(set(widths))


def process_image(
    raw_bytes: bytes,
    output_dir: Path,
    file_stem: str,
    url_prefix: str,
    photo_id: str,
    filename: str,
    caption: LocalizedText,
) -> ProcessedImage:
    """EXIF-orient, convert to RGB, and emit downscale-only responsive WebP variants."""
    register_heif_support()

    try:
        with Image.open(io.BytesIO(raw_bytes)) as src:
            oriented = ImageOps.exif_transpose(src)
            rgb = _to_rgb(oriented)
            orig_w, orig_h = rgb.size
            if orig_w <= 0 or orig_h <= 0:
                raise ImageProcessingError(f"Invalid dimensions for {filename}")

            output_dir.mkdir(parents=True, exist_ok=True)
            prefix = url_prefix.strip("/")
            target_widths = _compute_target_widths(orig_w)

            variants: list[ImageVariant] = []
            for target_w in target_widths:
                target_h = max(1, round(orig_h * (target_w / orig_w)))
                resized = (
                    rgb
                    if target_w == orig_w
                    else rgb.resize((target_w, target_h), Image.Resampling.LANCZOS)
                )
                out_name = f"{file_stem}-{target_w}w.webp"
                out_path = output_dir / out_name
                resized.save(
                    out_path,
                    format="WEBP",
                    quality=WEBP_QUALITY,
                    method=4,
                )
                rel_path = f"{prefix}/{out_name}" if prefix else out_name
                variants.append(
                    ImageVariant(width=target_w, height=target_h, path=rel_path)
                )

            largest = variants[-1]
            aspect_ratio = round(largest.width / largest.height, 4)
            return ProcessedImage(
                id=photo_id,
                filename=filename,
                caption=caption,
                width=largest.width,
                height=largest.height,
                aspect_ratio=aspect_ratio,
                variants=variants,
            )
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ImageProcessingError(f"Failed to process image '{filename}': {exc}") from exc


def _load_font(size: int, serif: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
        ]
        if serif
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size=size)
            except OSError:
                continue
    return ImageFont.load_default()


def generate_placeholder_image(
    output_dir: Path,
    file_stem: str,
    url_prefix: str,
    photo_id: str,
    filename: str,
    label: str,
    sublabel: str,
    caption: LocalizedText,
    width: int = 1600,
    height: int = 1067,
) -> ProcessedImage:
    """Render a sober warm-paper editorial placeholder with centered filler text."""
    img = Image.new("RGB", (width, height), PLACEHOLDER_SURFACE_RGB)
    draw = ImageDraw.Draw(img)

    inset = max(24, min(width, height) // 22)
    draw.rectangle(
        [(inset, inset), (width - inset, height - inset)],
        outline=PLACEHOLDER_BORDER_RGB,
        width=2,
    )
    inner_inset = inset + 12
    draw.rectangle(
        [(inner_inset, inner_inset), (width - inner_inset, height - inner_inset)],
        outline=PLACEHOLDER_BORDER_RGB,
        width=1,
    )

    title_size = max(24, min(width, height) // 18)
    sub_size = max(16, min(width, height) // 36)
    title_font = _load_font(title_size, serif=False)
    sub_font = _load_font(sub_size, serif=False)

    cx = width // 2
    cy = height // 2

    # Thin decorative horizontal rule between label and sublabel
    draw.text((cx, cy - int(title_size * 0.65)), label, fill=PLACEHOLDER_INK_RGB, font=title_font, anchor="mm")
    rule_half = max(36, width // 18)
    draw.line([(cx - rule_half, cy), (cx + rule_half, cy)], fill=PLACEHOLDER_BORDER_RGB, width=2)
    draw.text((cx, cy + int(sub_size * 1.45)), sublabel, fill=PLACEHOLDER_MUTED_RGB, font=sub_font, anchor="mm")

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return process_image(
        raw_bytes=buf.getvalue(),
        output_dir=output_dir,
        file_stem=file_stem,
        url_prefix=url_prefix,
        photo_id=photo_id,
        filename=filename,
        caption=caption,
    )
