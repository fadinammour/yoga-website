import fs from "node:fs";
import path from "node:path";
import type { Album, ProcessedImage, SiteContent } from "./types";

let cachedContent: SiteContent | null = null;

export function getSiteContent(): SiteContent {
  if (cachedContent) {
    return cachedContent;
  }

  const dataDir = path.resolve(process.cwd(), "src/data");
  const livePath = path.join(dataDir, "site-content.json");
  const samplePath = path.join(dataDir, "sample-content.json");
  const chosenPath = fs.existsSync(livePath) ? livePath : samplePath;

  const raw = fs.readFileSync(chosenPath, "utf-8");
  cachedContent = JSON.parse(raw) as SiteContent;
  return cachedContent;
}

export function getAlbumCover(album: Album): ProcessedImage | null {
  if (!album.photos.length) return null;
  if (album.coverPhotoId) {
    const match = album.photos.find((p) => p.id === album.coverPhotoId);
    if (match) return match;
  }
  return album.photos[0];
}

export function getHeroOrFallbackImage(content: SiteContent): ProcessedImage | null {
  if (content.site.heroImage) return content.site.heroImage;
  for (const album of content.albums) {
    const cover = getAlbumCover(album);
    if (cover) return cover;
  }
  return null;
}

export function getDefaultOgImage(content: SiteContent): ProcessedImage | null {
  if (content.site.heroImage) return content.site.heroImage;
  if (content.site.portraitImage) return content.site.portraitImage;
  for (const album of content.albums) {
    const cover = getAlbumCover(album);
    if (cover) return cover;
  }
  return null;
}

export function hasIyengarPage(content: SiteContent): boolean {
  const frLen = content.iyengar?.fr?.length ?? 0;
  const enLen = content.iyengar?.en?.length ?? 0;
  return frLen > 0 || enLen > 0;
}

export function getIyengarParagraphs(content: SiteContent, lang: "fr" | "en"): string[] {
  const localized = content.iyengar?.[lang] ?? [];
  if (localized.length > 0) return localized;
  return content.iyengar?.fr ?? content.iyengar?.en ?? [];
}
