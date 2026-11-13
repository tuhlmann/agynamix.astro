import type { Locale } from "./types";

// Routes that should *not* be language-prefixed.
// Blog and tags are localized under /de/blog and /de/tags.
const NON_LOCALIZED_PREFIXES: string[] = [];

function isExternal(href: string): boolean {
  return /^(https?:)?\/\//.test(href);
}

function isSpecialScheme(href: string): boolean {
  return /^(mailto:|tel:)/.test(href);
}

export function isBlogPath(pathname: string): boolean {
  const p = stripTrailingSlash(pathname || "/");
  const normalized = p === "/de" ? "/" : p.startsWith("/de/") ? p.slice(3) : p;
  return NON_LOCALIZED_PREFIXES.some(prefix => normalized === prefix || normalized.startsWith(`${prefix}/`));
}

export function stripTrailingSlash(pathname: string): string {
  if (pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

const englishHomeOverride = { name: "lang", value: "en" };

export function localizedHomeHref(lang: Locale): string {
  // An explicit English home link bypasses the saved-language redirect.
  return lang === "en" ? `/?${englishHomeOverride.name}=${englishHomeOverride.value}` : "/de/";
}

export function isExplicitEnglishHome(url: URL): boolean {
  return url.pathname === "/" && url.searchParams.get(englishHomeOverride.name) === englishHomeOverride.value;
}

export function withLangPrefix(lang: Locale, href: string): string {
  if (!href.startsWith("/")) return href;
  if (isExternal(href) || isSpecialScheme(href)) return href;
  if (isBlogPath(href)) return href;

  const normalized = stripTrailingSlash(href);
  if (lang === "de") {
    if (normalized === "/de" || normalized.startsWith("/de/")) return href;
    return normalized === "/" ? "/de/" : `/de${normalized}`;
  }

  // lang === "en"
  if (normalized === "/de") return "/";
  if (normalized.startsWith("/de/")) return normalized.slice(3) || "/";
  return href;
}

const DE_ALLOWLIST = new Set<string>([
  "/de/",
  "/de/about",
  "/de/clients",
  "/de/consulting",
  "/de/products",
  "/de/resume",
  "/de/imprint",
  "/de/privacy-policy",
]);

export function localeAlternates(pathname: string): { enPath: string; dePath: string } {
  const enPath = withLangPrefix("en", stripTrailingSlash(pathname || "/"));
  return { enPath, dePath: withLangPrefix("de", enPath) };
}

export function hasLocaleEquivalent(enPath: string, germanBlogPosts: ReadonlySet<string>): boolean {
  return (
    DE_ALLOWLIST.has(withLangPrefix("de", enPath)) ||
    enPath === "/blog" ||
    enPath === "/tags" ||
    enPath.startsWith("/tags/") ||
    germanBlogPosts.has(enPath)
  );
}

export function germanFallbackHref(enPath: string, germanBlogPosts: ReadonlySet<string>): string {
  if (!enPath.startsWith("/blog/")) return localizedHomeHref("de");

  const parent = enPath.slice(0, enPath.lastIndexOf("/"));
  return withLangPrefix("de", germanBlogPosts.has(parent) ? parent : "/blog");
}
