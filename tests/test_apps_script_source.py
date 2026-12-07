import base64
import json
from io import BytesIO
from pathlib import Path

import pytest

from scripts.drive_client import AppsScriptDriveSource
from scripts.sync_drive import main


class _FakeHTTPResponse:
    def __init__(self, payload: dict, status: int = 200):
        self._body = json.dumps(payload).encode("utf-8")
        self.status = status

    def read(self) -> bytes:
        return self._body

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def test_apps_script_source_list_export_download_and_info():
    requests_seen: list[dict] = []

    def fake_opener(req, timeout=60):
        assert req.get_method() == "POST"
        payload = json.loads(req.data.decode("utf-8"))
        requests_seen.append(payload)
        assert payload["token"] == "secret-tok"
        action = payload["action"]
        if action == "list":
            return _FakeHTTPResponse(
                {
                    "items": [
                        {
                            "id": "doc1",
                            "name": "Infos_Site",
                            "mimeType": "application/vnd.google-apps.document",
                            "description": "",
                        },
                        {
                            "id": "img1",
                            "name": "hero.jpg",
                            "mimeType": "image/jpeg",
                            "description": "Matin | Morning",
                        },
                    ]
                }
            )
        if action == "export":
            return _FakeHTTPResponse({"text": "[BIO]\nBonjour Paris\n"})
        if action == "download":
            return _FakeHTTPResponse(
                {"base64": base64.b64encode(b"\xff\xd8\xff\xe0test").decode("ascii")}
            )
        if action == "info":
            return _FakeHTTPResponse({"description": "Photo caption"})
        raise AssertionError(f"Unexpected action: {action}")

    source = AppsScriptDriveSource(
        endpoint_url="https://script.google.com/macros/s/fake/exec",
        token="secret-tok",
        opener=fake_opener,
    )

    items = source.list_children("root-folder")
    assert len(items) == 2
    assert items[0].id == "doc1"
    assert items[0].description == ""
    assert items[1].description == "Matin | Morning"

    assert source.export_doc_text("doc1") == "[BIO]\nBonjour Paris\n"
    assert source.download_file("img1") == b"\xff\xd8\xff\xe0test"
    assert source.get_file_description("img1") == "Photo caption"
    assert [r["action"] for r in requests_seen] == ["list", "export", "download", "info"]


def test_apps_script_source_raises_without_leaking_token_on_error():
    secret = "SUPER_SECRET_APPS_SCRIPT_TOKEN_123"

    def fake_opener(req, timeout=60):
        return _FakeHTTPResponse({"error": f"Unauthorized for {secret}"})

    source = AppsScriptDriveSource(
        endpoint_url="https://script.google.com/macros/s/fake/exec",
        token=secret,
        opener=fake_opener,
    )

    with pytest.raises(RuntimeError) as exc_info:
        source.list_children("root-folder")
    assert secret not in str(exc_info.value)


def test_cli_apps_script_fails_loudly_without_env(monkeypatch, capsys):
    monkeypatch.delenv("GOOGLE_APPS_SCRIPT_URL", raising=False)
    monkeypatch.delenv("GOOGLE_APPS_SCRIPT_TOKEN", raising=False)
    monkeypatch.setenv("GOOGLE_DRIVE_ROOT_FOLDER_ID", "folder-123")
    code = main(["--mode", "apps-script"])
    captured = capsys.readouterr()
    assert code != 0
    assert "GOOGLE_APPS_SCRIPT_URL" in captured.err


def test_apps_script_code_gs_exists_and_enforces_root_scoping():
    gs_path = Path("scripts/google-apps-script/Code.gs")
    assert gs_path.is_file()
    code = gs_path.read_text(encoding="utf-8")
    assert "function doPost(" in code
    assert "isInsideRoot_" in code
    assert "DriveApp" in code
    assert "DocumentApp" in code
