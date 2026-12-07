/**
 * Read-only Google Drive CMS bridge for fadinammour/yoga-website.
 *
 * Zero-GCP deployment:
 * 1. Go to https://script.google.com/ -> New project -> paste this file.
 * 2. Set API_TOKEN below to a long random secret string (e.g. 32+ random chars).
 * 3. Confirm ROOT_FOLDER_ID matches your Yoga_Site_CMS folder ID.
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Copy the Web app URL into GitHub Secret GOOGLE_APPS_SCRIPT_URL,
 *    your secret into GOOGLE_APPS_SCRIPT_TOKEN,
 *    and your folder ID into GOOGLE_DRIVE_ROOT_FOLDER_ID.
 *
 * Security:
 * - Strictly read-only (no write/delete/share operations).
 * - Requires API_TOKEN in the POST JSON body.
 * - Strictly jailed to ROOT_FOLDER_ID and its descendants (isInsideRoot_).
 */

const ROOT_FOLDER_ID = "1guk5alG2cakZMabGf7g_d-eowaV8cq3g";
const API_TOKEN = "REPLACE_WITH_LONG_RANDOM_SECRET_TOKEN";

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function tokensEqual_(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isInsideRoot_(item, rootId, depth) {
  const maxDepth = depth === undefined ? 6 : depth;
  if (item.getId() === rootId) return true;
  if (maxDepth <= 0) return false;
  const parents = item.getParents();
  while (parents.hasNext()) {
    const parent = parents.next();
    if (parent.getId() === rootId || isInsideRoot_(parent, rootId, maxDepth - 1)) {
      return true;
    }
  }
  return false;
}

function getAuthorizedFolder_(folderId) {
  const folder = DriveApp.getFolderById(folderId);
  if (folder.isTrashed() || !isInsideRoot_(folder, ROOT_FOLDER_ID)) {
    throw new Error("Folder is outside ROOT_FOLDER_ID or trashed");
  }
  return folder;
}

function getAuthorizedFile_(fileId) {
  const file = DriveApp.getFileById(fileId);
  if (file.isTrashed() || !isInsideRoot_(file, ROOT_FOLDER_ID)) {
    throw new Error("File is outside ROOT_FOLDER_ID or trashed");
  }
  return file;
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ error: "Missing POST body" });
    }
    const req = JSON.parse(e.postData.contents);
    if (
      API_TOKEN === "REPLACE_WITH_LONG_RANDOM_SECRET_TOKEN" ||
      !tokensEqual_(req.token, API_TOKEN)
    ) {
      return jsonResponse_({ error: "Unauthorized" });
    }

    const action = req.action;
    const id = String(req.id || "").trim();
    if (!id) {
      return jsonResponse_({ error: "Missing id" });
    }

    if (action === "list") {
      const folder = getAuthorizedFolder_(id);
      const items = [];

      const subFolders = folder.getFolders();
      while (subFolders.hasNext()) {
        const sub = subFolders.next();
        if (sub.isTrashed()) continue;
        items.push({
          id: sub.getId(),
          name: sub.getName(),
          mimeType: "application/vnd.google-apps.folder",
          description: sub.getDescription() || "",
        });
      }

      const files = folder.getFiles();
      while (files.hasNext()) {
        const file = files.next();
        if (file.isTrashed()) continue;
        items.push({
          id: file.getId(),
          name: file.getName(),
          mimeType: file.getMimeType(),
          description: file.getDescription() || "",
        });
      }

      return jsonResponse_({ items: items });
    }

    if (action === "export") {
      const file = getAuthorizedFile_(id);
      const mime = file.getMimeType();
      let text = "";
      if (mime === MimeType.GOOGLE_DOCS) {
        text = DocumentApp.openById(id).getBody().getText();
      } else {
        text = file.getBlob().getDataAsString("UTF-8");
      }
      return jsonResponse_({ text: text });
    }

    if (action === "download") {
      const file = getAuthorizedFile_(id);
      const bytes = file.getBlob().getBytes();
      return jsonResponse_({ base64: Utilities.base64Encode(bytes) });
    }

    if (action === "info") {
      const file = getAuthorizedFile_(id);
      return jsonResponse_({ description: file.getDescription() || "" });
    }

    return jsonResponse_({ error: "Unsupported action" });
  } catch (err) {
    return jsonResponse_({ error: String(err && err.message ? err.message : err) });
  }
}
