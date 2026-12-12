import io
from pathlib import Path

import pytest
from PIL import Image

from scripts.image_processor import (
    ImageProcessingError,
    generate_placeholder_image,
    process_image,
)
from scripts.models import LocalizedText


def _make_jpeg_bytes(width: int, height: int, orientation: int | None = None) -> bytes:
    img = Image.new("RGB", (width, height), color=(180, 170, 155))
    buf = io.BytesIO()
    if orientation is not None:
        exif = Image.Exif()
        exif[0x0112] = orientation
        img.save(buf, format="JPEG", exif=exif.tobytes())
    else:
        img.save(buf, format="JPEG")
    return buf.getvalue()


def test_process_image_generates_responsive_webp_variants(tmp_path: Path):
    raw = _make_jpeg_bytes(2000, 1000)
    result = process_image(
        raw_bytes=raw,
        output_dir=tmp_path,
        file_stem="photo-1",
        url_prefix="media/statues-and-trees",
        photo_id="photo-1",
        filename="IMG_001.jpg",
        caption=LocalizedText(fr="Matin", en="Morning"),
    )

    assert [v.width for v in result.variants] == [480, 960, 1600]
    assert result.width == 1600
    assert result.height == 800
    assert result.aspect_ratio == 2.0
    for variant in result.variants:
        assert not variant.path.startswith("/")
        expected_file = tmp_path / f"photo-1-{variant.width}w.webp"
        assert expected_file.exists()
        with Image.open(expected_file) as im:
            assert im.format == "WEBP"
            assert im.size == (variant.width, variant.height)


def test_process_image_never_upscales_small_images(tmp_path: Path):
    img = Image.new("RGB", (320, 240), color=(120, 130, 125))
    buf = io.BytesIO()
    img.save(buf, format="PNG")

    result = process_image(
        raw_bytes=buf.getvalue(),
        output_dir=tmp_path,
        file_stem="small-1",
        url_prefix="media/album",
        photo_id="small-1",
        filename="small.png",
        caption=LocalizedText(fr="", en=""),
    )

    assert [v.width for v in result.variants] == [320]
    assert result.width == 320
    assert result.height == 240


def test_process_image_applies_exif_orientation(tmp_path: Path):
    # Stored as landscape 1000x600 with EXIF Orientation=6 (rotate 90 CW -> 600x1000 portrait)
    raw = _make_jpeg_bytes(1000, 600, orientation=6)
    result = process_image(
        raw_bytes=raw,
        output_dir=tmp_path,
        file_stem="portrait-1",
        url_prefix="media/site",
        photo_id="portrait-1",
        filename="portrait.jpg",
        caption=LocalizedText(fr="", en=""),
    )

    assert result.width == 600
    assert result.height == 1000
    assert result.width < result.height


def test_process_image_handles_rgba_transparency(tmp_path: Path):
    img = Image.new("RGBA", (600, 600), color=(90, 100, 95, 128))
    buf = io.BytesIO()
    img.save(buf, format="PNG")

    result = process_image(
        raw_bytes=buf.getvalue(),
        output_dir=tmp_path,
        file_stem="alpha-1",
        url_prefix="media/album",
        photo_id="alpha-1",
        filename="alpha.png",
        caption=LocalizedText(fr="", en=""),
    )

    assert [v.width for v in result.variants] == [480, 600]


def test_process_image_corrupt_bytes_raises_image_processing_error(tmp_path: Path):
    with pytest.raises(ImageProcessingError):
        process_image(
            raw_bytes=b"not-a-valid-image",
            output_dir=tmp_path,
            file_stem="bad-1",
            url_prefix="media/album",
            photo_id="bad-1",
            filename="bad.jpg",
            caption=LocalizedText(fr="", en=""),
        )


def test_generate_placeholder_image_renders_editorial_webp_with_text(tmp_path: Path):
    result = generate_placeholder_image(
        output_dir=tmp_path,
        file_stem="hero",
        url_prefix="media/site",
        photo_id="hero",
        filename="hero.webp",
        label="Hero Photograph",
        sublabel="Drop hero.jpg in Yoga_Site_CMS/",
        caption=LocalizedText(fr="Lumière matinale", en="Morning light"),
        width=1600,
        height=1067,
    )

    assert [v.width for v in result.variants] == [480, 960, 1600]
    rendered = tmp_path / "hero-960w.webp"
    assert rendered.exists()
    with Image.open(rendered) as im:
        colors = im.getcolors(maxcolors=100000)
        assert colors is None or len(colors) > 2


def test_canvas_and_placeholder_palette_matches_pierre_et_mousse_tokens():
    from scripts.image_processor import (
        CANVAS_BG_RGB,
        PLACEHOLDER_BORDER_RGB,
        PLACEHOLDER_INK_RGB,
        PLACEHOLDER_MUTED_RGB,
        PLACEHOLDER_SURFACE_RGB,
    )

    assert CANVAS_BG_RGB == (250, 249, 245)  # #FAF9F5
    assert PLACEHOLDER_SURFACE_RGB == (242, 239, 233)  # #F2EFE9
    assert PLACEHOLDER_BORDER_RGB == (226, 221, 212)  # #E2DDD4
    assert PLACEHOLDER_INK_RGB == (29, 33, 30)  # #1D211E
    assert PLACEHOLDER_MUTED_RGB == (82, 90, 84)  # #525A54

