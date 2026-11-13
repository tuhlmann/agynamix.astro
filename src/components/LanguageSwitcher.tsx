import { createSignal, onCleanup, onMount } from "solid-js"
import { Dynamic } from "solid-js/web"
import FlagDE from "../blocks/FlagDE"
import FlagUS from "../blocks/FlagUS"
import { readRememberedLanguage, rememberLanguage } from "../i18n/language-cookie"
import { withLangPrefix } from "../i18n/routes"
import { t } from "../i18n/t"
import type { Locale } from "../i18n/types"

interface Props {
  lang: Locale
  alternateHref: string
  hasEquivalent: boolean
}

export default function LanguageSwitcher(props: Props) {
  const [ready, setReady] = createSignal(false)
  const [remember, setRemember] = createSignal(false)
  const syncPreference = () => setRemember(Boolean(readRememberedLanguage()))
  let disclosure!: HTMLDetailsElement
  let summary!: HTMLElement

  onMount(() => {
    syncPreference()
    setReady(true)
    window.addEventListener("pageshow", syncPreference)
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!disclosure.contains(event.target as Node)) disclosure.open = false
    }
    document.addEventListener("pointerdown", closeOnOutsideClick)
    onCleanup(() => {
      window.removeEventListener("pageshow", syncPreference)
      document.removeEventListener("pointerdown", closeOnOutsideClick)
    })
  })

  const languageLabel = (lang: Locale) => lang === "de" ? "Deutsch" : "English"
  const flags = { en: FlagUS, de: FlagDE }
  const policyHref = () => withLangPrefix(props.lang, "/privacy-policy") + `#language-${props.lang}`

  return (
    <details
      ref={disclosure}
      class="relative"
      on:toggle={() => { if (disclosure.open) syncPreference() }}
      onFocusOut={event => {
        if (event.relatedTarget instanceof Node && !disclosure.contains(event.relatedTarget)) {
          disclosure.open = false
        }
      }}
      onKeyDown={event => {
        if (event.key !== "Escape" || !disclosure.open) return
        event.preventDefault()
        disclosure.open = false
        summary.focus()
      }}
    >
      <summary
        ref={summary}
        class="flex cursor-pointer list-none items-center gap-1 rounded-md border border-transparent px-2 py-1 text-sm font-medium text-gray-600 hover:border-[color:var(--hover-light)] [&::-webkit-details-marker]:hidden"
        aria-label={`${t(props.lang, "language.label")}: ${languageLabel(props.lang)}`}
      >
        <Dynamic component={flags[props.lang]} aria-hidden="true" />
        {props.lang.toUpperCase()} <span aria-hidden="true">▾</span>
      </summary>
      <div class="absolute right-0 z-20 mt-2 w-max max-w-[calc(100vw-2rem)] rounded-md border border-gray-200 bg-white p-2 text-sm text-gray-700 shadow-lg">
        <ul>
          {(["en", "de"] as const).map(lang => {
            const Flag = flags[lang]
            return (
              <li>
                {lang === props.lang ? (
                  <span class="flex items-center gap-2 rounded px-2 py-1 font-semibold" aria-current="true">
                    <Flag aria-hidden="true" />
                    <span lang={lang}>{languageLabel(lang)}</span>
                    <span class="ml-auto" aria-hidden="true">✓</span>
                  </span>
                ) : (
                  <a
                    class="flex items-center gap-2 rounded px-2 py-1 hover:bg-gray-100"
                    href={props.alternateHref}
                    lang={lang}
                    hreflang={props.hasEquivalent ? lang : undefined}
                    onClick={event => {
                      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                      if (readRememberedLanguage()) rememberLanguage(lang)
                    }}
                  >
                    <Flag aria-hidden="true" />
                    {languageLabel(lang)}
                  </a>
                )}
              </li>
            )
          })}
        </ul>
        <div class="mt-1 border-t border-gray-200 px-2 pt-2">
          <label class="flex cursor-pointer items-start gap-2">
            <input
              class="mt-0.5 rounded"
              type="checkbox"
              checked={remember()}
              disabled={!ready()}
              onChange={event => {
                rememberLanguage(event.currentTarget.checked ? props.lang : undefined)
                syncPreference()
                event.currentTarget.checked = remember()
              }}
            />
            {t(props.lang, "language.remember")}
          </label>
          <a class="mt-1 block pl-6 text-xs underline" href={policyHref()}>
            {t(props.lang, "language.privacy")}
          </a>
        </div>
      </div>
    </details>
  )
}
