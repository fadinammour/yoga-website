import test from "node:test";
import assert from "node:assert/strict";
import {
  withBase,
  getLocalizedPath,
  getAlternatePath,
  getContactPath,
  buildSrcSet,
} from "../src/lib/url-core.mjs";

test("withBase handles repo subpath and root base without double slashes", () => {
  assert.equal(withBase("/fr/yoga/", "/yoga-website"), "/yoga-website/fr/yoga/");
  assert.equal(
    withBase("media/a/1-480w.webp", "/yoga-website/"),
    "/yoga-website/media/a/1-480w.webp"
  );
  assert.equal(withBase("/fr/yoga/", "/"), "/fr/yoga/");
  assert.equal(withBase("media/a/1-480w.webp", "/"), "/media/a/1-480w.webp");
  assert.equal(withBase("/", "/yoga-website"), "/yoga-website/");
});

test("getLocalizedPath and getAlternatePath map FR <-> EN routes including album slugs", () => {
  assert.equal(
    getLocalizedPath("fr", "gallery", undefined, "/yoga-website"),
    "/yoga-website/fr/photographie/"
  );
  assert.equal(
    getAlternatePath("fr", "gallery", undefined, "/yoga-website"),
    "/yoga-website/en/photography/"
  );
  assert.equal(
    getLocalizedPath("fr", "album", "statues-and-trees", "/"),
    "/fr/photographie/statues-and-trees/"
  );
  assert.equal(
    getAlternatePath("fr", "album", "statues-and-trees", "/"),
    "/en/photography/statues-and-trees/"
  );
  assert.equal(
    getAlternatePath("en", "legal", undefined, "/"),
    "/fr/mentions-legales/"
  );
  assert.equal(
    getAlternatePath("en", "about", undefined, "/yoga-website"),
    "/yoga-website/fr/a-propos/"
  );
  assert.equal(
    getLocalizedPath("fr", "iyengar", undefined, "/yoga-website"),
    "/yoga-website/fr/yoga-iyengar/"
  );
  assert.equal(
    getAlternatePath("fr", "iyengar", undefined, "/yoga-website"),
    "/yoga-website/en/iyengar-yoga/"
  );
  assert.equal(
    getLocalizedPath("fr", "private", undefined, "/yoga-website"),
    "/yoga-website/fr/cours-prives/"
  );
  assert.equal(
    getAlternatePath("fr", "private", undefined, "/yoga-website"),
    "/yoga-website/en/private-classes/"
  );
});

test("getContactPath preserves trailing slash and base path before theme query parameter", () => {
  assert.equal(
    getContactPath("fr", "zoom_classes", "/yoga-website"),
    "/yoga-website/fr/contact/?theme=zoom_classes"
  );
  assert.equal(
    getContactPath("en", "private_classes", "/"),
    "/en/contact/?theme=private_classes"
  );
  assert.equal(
    getContactPath("fr", undefined, "/yoga-website"),
    "/yoga-website/fr/contact/"
  );
  assert.equal(
    getContactPath("fr", "   ", "/yoga-website"),
    "/yoga-website/fr/contact/"
  );
});

test("buildSrcSet prefixes every variant with base path", () => {
  const srcset = buildSrcSet(
    [
      { width: 480, height: 320, path: "media/a/1-480w.webp" },
      { width: 960, height: 640, path: "media/a/1-960w.webp" },
    ],
    "/yoga-website"
  );
  assert.equal(
    srcset,
    "/yoga-website/media/a/1-480w.webp 480w, /yoga-website/media/a/1-960w.webp 960w"
  );
});
