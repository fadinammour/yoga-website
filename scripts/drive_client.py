"""Google Drive read-only source adapters (Service Account API v3 + local gdrive CLI)."""

from __future__ import annotations

import io
import json
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol


@dataclass(frozen=True)
class DriveItem:
    id: str
    name: str
    mime_type: str
    description: str | None = None


class DriveSource(Protocol):
    def list_children(self, folder_id: str) -> list[DriveItem]: ...
    def export_doc_text(self, file_id: str) -> str: ...
    def download_file(self, file_id: str) -> bytes: ...
    def get_file_description(self, file_id: str) -> str: ...


class GoogleServiceAccountSource:
    """Production Google Drive API v3 client using a Service Account credential."""

    SCOPES = ["https://www.googleapis.com/auth/drive.readonly"]

    def __init__(self, credentials_json_or_path: str) -> None:
        from google.oauth2 import service_account
        from googleapiclient.discovery import build

        raw = credentials_json_or_path.strip()
        if raw.startswith("{"):
            info = json.loads(raw)
            creds = service_account.Credentials.from_service_account_info(
                info, scopes=self.SCOPES
            )
        else:
            cred_path = Path(raw)
            if not cred_path.is_file():
                raise ValueError(
                    "GOOGLE_SERVICE_ACCOUNT_JSON is neither valid JSON nor an existing file path."
                )
            creds = service_account.Credentials.from_service_account_file(
                str(cred_path), scopes=self.SCOPES
            )

        self._service = build("drive", "v3", credentials=creds, cache_discovery=False)

    def list_children(self, folder_id: str) -> list[DriveItem]:
        items: list[DriveItem] = []
        page_token: str | None = None
        escaped_id = folder_id.replace("'", "\\'")
        query = f"'{escaped_id}' in parents and trashed = false"

        while True:
            response = (
                self._service.files()
                .list(
                    q=query,
                    spaces="drive",
                    fields="nextPageToken, files(id, name, mimeType, description)",
                    pageSize=1000,
                    pageToken=page_token,
                    supportsAllDrives=True,
                    includeItemsFromAllDrives=True,
                )
                .execute()
            )
            for entry in response.get("files", []):
                items.append(
                    DriveItem(
                        id=entry["id"],
                        name=entry["name"],
                        mime_type=entry.get("mimeType", ""),
                        description=entry.get("description", "") or "",
                    )
                )
            page_token = response.get("nextPageToken")
            if not page_token:
                break

        return items

    def export_doc_text(self, file_id: str) -> str:
        from googleapiclient.http import MediaIoBaseDownload

        request = self._service.files().export_media(
            fileId=file_id, mimeType="text/plain"
        )
        buf = io.BytesIO()
        downloader = MediaIoBaseDownload(buf, request)
        done = False
        while not done:
            _, done = downloader.next_chunk()
        return buf.getvalue().decode("utf-8", errors="replace")

    def download_file(self, file_id: str) -> bytes:
        from googleapiclient.http import MediaIoBaseDownload

        request = self._service.files().get_media(
            fileId=file_id, supportsAllDrives=True
        )
        buf = io.BytesIO()
        downloader = MediaIoBaseDownload(buf, request)
        done = False
        while not done:
            _, done = downloader.next_chunk()
        return buf.getvalue()

    def get_file_description(self, file_id: str) -> str:
        resp = (
            self._service.files()
            .get(fileId=file_id, fields="description", supportsAllDrives=True)
            .execute()
        )
        return str(resp.get("description", "") or "")


class GDriveCLISource:
    """Local / Antigravity convenience adapter wrapping `gdrive readonly`."""

    def _run(self, args: list[str]) -> str:
        proc = subprocess.run(
            ["gdrive", "readonly", *args],
            check=True,
            capture_output=True,
            text=True,
        )
        return proc.stdout

    def list_children(self, folder_id: str) -> list[DriveItem]:
        stdout = self._run(["ls", folder_id, "--json"])
        entries = json.loads(stdout) if stdout.strip() else []
        return [
            DriveItem(
                id=entry["id"],
                name=entry["name"],
                mime_type=entry.get("mimeType", ""),
                description=entry["description"] if "description" in entry else None,
            )
            for entry in entries
        ]

    def export_doc_text(self, file_id: str) -> str:
        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "doc.txt"
            self._run(["export", file_id, str(out_path), "--format", "txt"])
            return out_path.read_text(encoding="utf-8", errors="replace")

    def download_file(self, file_id: str) -> bytes:
        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "file.bin"
            self._run(["download", file_id, "--out", str(out_path)])
            return out_path.read_bytes()

    def get_file_description(self, file_id: str) -> str:
        try:
            stdout = self._run(["info", file_id, "--json"])
            data = json.loads(stdout) if stdout.strip() else {}
            return str(data.get("description", "") or "")
        except (subprocess.CalledProcessError, json.JSONDecodeError):
            return ""


class AppsScriptDriveSource:
    """Zero-GCP read-only Drive adapter talking to a deployed Google Apps Script Web App."""

    def __init__(
        self,
        endpoint_url: str,
        token: str,
        timeout: int = 60,
        opener=None,
    ) -> None:
        self._endpoint_url = endpoint_url.strip()
        self._token = token.strip()
        self._timeout = timeout
        if opener is None:
            import urllib.request

            self._opener = urllib.request.urlopen
        else:
            self._opener = opener

    def _call(self, action: str, item_id: str) -> dict:
        import urllib.error
        import urllib.request

        body = json.dumps(
            {"token": self._token, "action": action, "id": item_id}
        ).encode("utf-8")
        req = urllib.request.Request(
            self._endpoint_url,
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with self._opener(req, timeout=self._timeout) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
        except urllib.error.URLError as exc:
            raise RuntimeError(
                f"Apps Script request failed for action '{action}' (network/HTTP error)."
            ) from exc

        try:
            data = json.loads(raw)
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                f"Apps Script returned non-JSON response for action '{action}'. "
                "Verify the Web App is deployed with 'Who has access: Anyone'."
            ) from exc

        if not isinstance(data, dict):
            raise RuntimeError(f"Unexpected Apps Script payload for action '{action}'.")
        if "error" in data and data["error"]:
            msg = str(data["error"])
            if self._token:
                msg = msg.replace(self._token, "[REDACTED]")
            raise RuntimeError(f"Apps Script error ({action}): {msg}")
        return data

    def list_children(self, folder_id: str) -> list[DriveItem]:
        data = self._call("list", folder_id)
        return [
            DriveItem(
                id=entry["id"],
                name=entry["name"],
                mime_type=entry.get("mimeType", ""),
                description=entry.get("description", "") or "",
            )
            for entry in data.get("items", [])
        ]

    def export_doc_text(self, file_id: str) -> str:
        data = self._call("export", file_id)
        return str(data.get("text", ""))

    def download_file(self, file_id: str) -> bytes:
        import base64

        data = self._call("download", file_id)
        return base64.b64decode(str(data.get("base64", "")))

    def get_file_description(self, file_id: str) -> str:
        data = self._call("info", file_id)
        return str(data.get("description", "") or "")

