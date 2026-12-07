import io
import json
from pathlib import Path

from PIL import Image

from scripts.drive_client import DriveItem
from scripts.sync_drive import main, sync_from_source, sync_sample


def _jpeg_bytes(w: int = 800, h: int = 600, color=(150, 145, 138)) -> bytes:
    img = Image.new("RGB", (w, h), color=color)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


class FakeDriveSource:
    def __init__(
        self,
        children: dict[str, list[DriveItem]],
        docs: dict[str, str],
        files: dict[str, bytes],
    ):
        self._children = children
        self._docs = docs
        self._files = files

    def list_children(self, folder_id: str) -> list[DriveItem]:
        return list(self._children.get(folder_id, []))

    def export_doc_text(self, file_id: str) -> str:
        return self._docs.get(file_id, "")

    def download_file(self, file_id: str) -> bytes:
        return self._files[file_id]

    def get_file_description(self, file_id: str) -> str:
        for items in self._children.values():
            for item in items:
                if item.id == file_id:
                    return item.description
        return ""


def test_sync_from_source_full_drive_with_hero_portrait_and_albums(tmp_path: Path):
    source = FakeDriveSource(
        children={
            "root": [
                DriveItem("doc-infos", "Infos_Site", "application/vnd.google-apps.document"),
                DriveItem("img-hero", "hero.jpg", "image/jpeg", "Lumière | Light"),
                DriveItem("img-portrait", "portrait.jpg", "image/jpeg"),
                DriveItem("fld-albums", "Albums", "application/vnd.google-apps.folder"),
            ],
            "fld-albums": [
                DriveItem("alb-2", "02_Retraite_Normandie", "application/vnd.google-apps.folder"),
                DriveItem("alb-1", "01_Lumière_Matinale", "application/vnd.google-apps.folder"),
            ],
            "alb-1": [
                DriveItem("desc-1", "description", "application/vnd.google-apps.document"),
                DriveItem("p-2", "IMG_002.jpg", "image/jpeg", "Drive fallback caption"),
                DriveItem("p-1", "00_cover.jpg", "image/jpeg", "Drive cover caption"),
            ],
            "alb-2": [
                DriveItem("p-3", "IMG_010.jpg", "image/jpeg", "Mer calme | Calm sea"),
            ],
        },
        docs={
            "doc-infos": (
                "[SITE_TITLE]\nClara Moreau\n\n[BIO]\nYoga à Paris.\n\n"
                "[COURS_STUDIOS]\nLundi | 19h00 | Studio Marais | Paris 3e\n\n"
                "[CONTACT]\nEmail: clara@example.com\n\n"
                "=== EN ===\n[BIO]\nYoga in Paris.\n"
            ),
            "desc-1": (
                "Lumière Matinale\n\nDouceur d'automne.\n\n"
                "[CAPTIONS]\n00_cover.jpg: Couverture doc | Doc cover\n\n"
                "=== EN ===\nMorning Light\n\nAutumn softness.\n"
            ),
        },
        files={
            "img-hero": _jpeg_bytes(1600, 1000),
            "img-portrait": _jpeg_bytes(900, 1200),
            "p-1": _jpeg_bytes(1200, 800),
            "p-2": _jpeg_bytes(1000, 1000),
            "p-3": _jpeg_bytes(1000, 750),
        },
    )

    out_data = tmp_path / "site-content.json"
    out_media = tmp_path / "media"
    result = sync_from_source(
        source=source,
        root_folder_id="root",
        out_data=out_data,
        out_media=out_media,
        sample_fallback_path=Path("src/data/sample-content.json"),
        source_label="service-account",
        clean=True,
    )

    assert out_data.exists()
    assert result.site.title.fr == "Clara Moreau"
    assert result.site.hero_image is not None
    assert result.site.portrait_image is not None
    assert [a.slug for a in result.albums] == ["lumiere-matinale", "retraite-normandie"]
    assert result.albums[0].cover_photo_id == "p-1"
    # Mobile [CAPTIONS] overrides Drive metadata
    assert result.albums[0].photos[0].caption.fr == "Couverture doc"
    assert result.albums[0].photos[0].caption.en == "Doc cover"
    # Second photo keeps Drive metadata
    assert result.albums[0].photos[1].caption.fr == "Drive fallback caption"


def test_sync_from_source_empty_infos_site_merges_sample_text_with_real_albums(tmp_path: Path):
    source = FakeDriveSource(
        children={
            "root": [
                DriveItem("doc-infos", "Infos_Site", "application/vnd.google-apps.document"),
                DriveItem("fld-albums", "Albums", "application/vnd.google-apps.folder"),
            ],
            "fld-albums": [
                DriveItem("alb-1", "01_Statues_and_Trees", "application/vnd.google-apps.folder"),
            ],
            "alb-1": [
                DriveItem("p-1", "PHOTO-1.jpg", "image/jpeg"),
            ],
        },
        docs={"doc-infos": "\ufeff\n"},
        files={"p-1": _jpeg_bytes(1200, 900)},
    )

    out_data = tmp_path / "site-content.json"
    out_media = tmp_path / "media"
    result = sync_from_source(
        source=source,
        root_folder_id="root",
        out_data=out_data,
        out_media=out_media,
        sample_fallback_path=Path("src/data/sample-content.json"),
        source_label="gdrive-cli",
        clean=True,
    )

    assert len(result.bio.fr) >= 1
    assert len(result.classes.studios_fr) >= 1
    assert [a.slug for a in result.albums] == ["statues-and-trees"]
    assert len(result.albums[0].photos) == 1


def test_sync_from_source_disambiguates_colliding_album_slugs(tmp_path: Path):
    source = FakeDriveSource(
        children={
            "root": [DriveItem("fld-albums", "Albums", "application/vnd.google-apps.folder")],
            "fld-albums": [
                DriveItem("a1", "01_Lumière", "application/vnd.google-apps.folder"),
                DriveItem("a2", "02_Lumiere", "application/vnd.google-apps.folder"),
            ],
            "a1": [DriveItem("p1", "1.jpg", "image/jpeg")],
            "a2": [DriveItem("p2", "2.jpg", "image/jpeg")],
        },
        docs={},
        files={"p1": _jpeg_bytes(), "p2": _jpeg_bytes()},
    )

    result = sync_from_source(
        source=source,
        root_folder_id="root",
        out_data=tmp_path / "site-content.json",
        out_media=tmp_path / "media",
        sample_fallback_path=Path("src/data/sample-content.json"),
        source_label="service-account",
        clean=True,
    )

    assert [a.slug for a in result.albums] == ["lumiere", "lumiere-2"]


def test_sync_from_source_skips_corrupt_image_with_warning(tmp_path: Path, capsys):
    source = FakeDriveSource(
        children={
            "root": [DriveItem("fld-albums", "Albums", "application/vnd.google-apps.folder")],
            "fld-albums": [DriveItem("a1", "01_Paris", "application/vnd.google-apps.folder")],
            "a1": [
                DriveItem("p1", "01_good.jpg", "image/jpeg"),
                DriveItem("p2", "02_corrupt.jpg", "image/jpeg"),
            ],
        },
        docs={},
        files={"p1": _jpeg_bytes(), "p2": b"corrupt-bytes"},
    )

    result = sync_from_source(
        source=source,
        root_folder_id="root",
        out_data=tmp_path / "site-content.json",
        out_media=tmp_path / "media",
        sample_fallback_path=Path("src/data/sample-content.json"),
        source_label="service-account",
        clean=True,
    )

    captured = capsys.readouterr()
    assert "02_corrupt.jpg" in captured.err
    assert len(result.albums[0].photos) == 1
    assert result.albums[0].photos[0].id == "p1"


def test_sync_sample_generates_placeholder_media_and_manifest(tmp_path: Path):
    out_data = tmp_path / "site-content.json"
    out_media = tmp_path / "media"
    result = sync_sample(
        sample_fallback_path=Path("src/data/sample-content.json"),
        out_data=out_data,
        out_media=out_media,
        clean=True,
    )

    assert out_data.exists()
    data = json.loads(out_data.read_text(encoding="utf-8"))
    assert data["source"] == "sample"
    assert result.site.hero_image is not None
    assert result.site.portrait_image is not None
    assert len(result.albums) >= 1
    assert len(result.albums[0].photos) >= 1
    for variant in result.site.hero_image.variants:
        rel = variant.path.removeprefix("media/")
        assert (out_media / rel).exists()


def test_cli_service_account_fails_loudly_without_credentials(monkeypatch, capsys):
    monkeypatch.delenv("GOOGLE_SERVICE_ACCOUNT_JSON", raising=False)
    monkeypatch.delenv("GOOGLE_DRIVE_ROOT_FOLDER_ID", raising=False)
    code = main(["--mode", "service-account"])
    captured = capsys.readouterr()
    assert code != 0
    assert "GOOGLE_SERVICE_ACCOUNT_JSON" in captured.err or "GOOGLE_DRIVE_ROOT_FOLDER_ID" in captured.err
