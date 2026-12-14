const ROUTE_PATHS = {
  fr: {
    home: "/fr/",
    yoga: "/fr/yoga/",
    private: "/fr/cours-prives/",
    iyengar: "/fr/yoga-iyengar/",
    gallery: "/fr/photographie/",
    album: "/fr/photographie/",
    about: "/fr/a-propos/",
    contact: "/fr/contact/",
    legal: "/fr/mentions-legales/",
  },
  en: {
    home: "/en/",
    yoga: "/en/yoga/",
    private: "/en/private-classes/",
    iyengar: "/en/iyengar-yoga/",
    gallery: "/en/photography/",
    album: "/en/photography/",
    about: "/en/about/",
    contact: "/en/contact/",
    legal: "/en/legal/",
  },
};

/**
 * Join an internal route or relative media path onto Astro's base path without double slashes.
 * @param {string} path
 * @param {string} [base]
 * @returns {string}
 */
export function withBase(path, base = "/") {
  const normalizedBase =
    base && base !== "/" ? `/${base.replace(/^\/+|\/+$/g, "")}` : "";
  const cleanedPath = path.replace(/^\/+/, "");
  if (!cleanedPath) {
    return normalizedBase ? `${normalizedBase}/` : "/";
  }
  return `${normalizedBase}/${cleanedPath}`;
}

/**
 * Return the localized URL path for a given language, route key, and optional album slug.
 * @param {"fr"|"en"} lang
 * @param {"home"|"yoga"|"private"|"iyengar"|"gallery"|"album"|"about"|"contact"|"legal"} route
 * @param {string} [slug]
 * @param {string} [base]
 * @returns {string}
 */
export function getLocalizedPath(lang, route, slug, base = "/") {
  const map = ROUTE_PATHS[lang] || ROUTE_PATHS.fr;
  let routePath = map[route] || map.home;
  if (route === "album" && slug) {
    routePath = `${routePath}${slug.replace(/^\/+|\/+$/g, "")}/`;
  }
  return withBase(routePath, base);
}

/**
 * Return the counterpart path in the other language, preserving the current route and album slug.
 * @param {"fr"|"en"} lang
 * @param {"home"|"yoga"|"private"|"iyengar"|"gallery"|"album"|"about"|"contact"|"legal"} route
 * @param {string} [slug]
 * @param {string} [base]
 * @returns {string}
 */
export function getAlternatePath(lang, route, slug, base = "/") {
  const other = lang === "fr" ? "en" : "fr";
  return getLocalizedPath(other, route, slug, base);
}

/**
 * Return the localized contact page URL with an optional pre-selected theme query parameter.
 * @param {"fr"|"en"} lang
 * @param {"studio_classes"|"zoom_classes"|"private_classes"|"other"} [theme]
 * @param {string} [base]
 * @returns {string}
 */
export function getContactPath(lang, theme, base = "/") {
  const baseContact = getLocalizedPath(lang, "contact", undefined, base);
  const trimmedTheme = String(theme ?? "").trim();
  return trimmedTheme
    ? `${baseContact}?theme=${encodeURIComponent(trimmedTheme)}`
    : baseContact;
}

/**
 * Build a responsive `srcset` string from processed WebP variants.
 * @param {Array<{width: number, height: number, path: string}>} variants
 * @param {string} [base]
 * @returns {string}
 */
export function buildSrcSet(variants, base = "/") {
  return variants
    .map((variant) => `${withBase(variant.path, base)} ${variant.width}w`)
    .join(", ");
}

/**
 * Resolve a path against an optional site origin URL.
 * @param {string} path
 * @param {URL|string} [site]
 * @returns {string}
 */
export function toAbsoluteUrl(path, site) {
  if (!site) return path;
  return new URL(path, site).toString();
}
