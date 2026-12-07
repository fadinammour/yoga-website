import type { ImageVariant, Lang, RouteKey } from "./types";
import {
  buildSrcSet as rawBuildSrcSet,
  getAlternatePath as rawGetAlternatePath,
  getLocalizedPath as rawGetLocalizedPath,
  toAbsoluteUrl as rawToAbsoluteUrl,
  withBase as rawWithBase,
} from "./url-core.mjs";

const DEFAULT_BASE = import.meta.env.BASE_URL || "/";

export function withBase(path: string, base: string = DEFAULT_BASE): string {
  return rawWithBase(path, base);
}

export function getLocalizedPath(
  lang: Lang,
  route: RouteKey,
  slug?: string,
  base: string = DEFAULT_BASE
): string {
  return rawGetLocalizedPath(lang, route, slug, base);
}

export function getAlternatePath(
  lang: Lang,
  route: RouteKey,
  slug?: string,
  base: string = DEFAULT_BASE
): string {
  return rawGetAlternatePath(lang, route, slug, base);
}

export function buildSrcSet(
  variants: ImageVariant[],
  base: string = DEFAULT_BASE
): string {
  return rawBuildSrcSet(variants, base);
}

export function toAbsoluteUrl(path: string, site?: URL | string): string {
  return rawToAbsoluteUrl(path, site);
}
