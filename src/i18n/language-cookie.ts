import type { Locale } from "./types"

const cookieName = "remembered-language"
const maxAge = 30 * 24 * 60 * 60

export function readRememberedLanguage(): Locale | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${cookieName}=(en|de)(?:;|$)`))
  return match?.[1] as Locale | undefined
}

export function rememberLanguage(language?: Locale) {
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${cookieName}=${language ?? ""}; Path=/; Max-Age=${language ? maxAge : 0}; SameSite=Lax${secure}`
}

export function clearRetiredCookies() {
  const cookies = document.cookie.split(";").map(cookie => cookie.trim().split("=", 1)[0])
  if (cookies.includes("preferred-lang")) {
    document.cookie = "preferred-lang=; Path=/; Max-Age=0"
  }
  // Remove this cleanup when the cookie dialog is re-enabled.
  if (cookies.includes("cc_cookie")) {
    const expired = "cc_cookie=; Path=/; Max-Age=0"
    document.cookie = expired
    const host = location.hostname
    // The disabled dialog also set a Domain attribute on production hosts.
    if (host.includes(".")) {
      document.cookie = `${expired}; Domain=${host}`
    }
    if (host === "www.agynamix.de" || host === "www.agynamix.com") {
      document.cookie = `${expired}; Domain=${host.slice(4)}`
    }
  }
}
