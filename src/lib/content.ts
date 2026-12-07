import fs from "node:fs";
import path from "node:path";
import type { Album, ImageVariant, Lang, ProcessedImage, SiteContent } from "./types";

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

function getFirstAlbumCover(content: SiteContent): ProcessedImage | null {
  for (const album of content.albums) {
    const cover = getAlbumCover(album);
    if (cover) return cover;
  }
  return null;
}

export function getHeroOrFallbackImage(content: SiteContent): ProcessedImage | null {
  return content.site.heroImage ?? getFirstAlbumCover(content);
}

export function getDefaultOgImage(content: SiteContent): ProcessedImage | null {
  return content.site.heroImage ?? content.site.portraitImage ?? getFirstAlbumCover(content);
}

export function getLargestVariant(image: ProcessedImage | null | undefined): ImageVariant | null {
  if (!image || !image.variants.length) return null;
  return image.variants[image.variants.length - 1];
}

export function getPhotoAlt(
  photo: ProcessedImage,
  lang: Lang,
  albumTitle: string,
  index: number,
  photoLabel: string
): string {
  return photo.caption[lang] || `${albumTitle} — ${photoLabel} ${index + 1}`;
}

export function hasIyengarPage(content: SiteContent): boolean {
  const frLen = content.iyengar?.fr?.length ?? 0;
  const enLen = content.iyengar?.en?.length ?? 0;
  return frLen > 0 || enLen > 0;
}

export function getIyengarParagraphs(content: SiteContent, lang: Lang): string[] {
  const localized = content.iyengar?.[lang] ?? [];
  if (localized.length > 0) return localized;
  return content.iyengar?.fr ?? content.iyengar?.en ?? [];
}
