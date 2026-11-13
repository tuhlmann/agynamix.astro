import { createSignal, For, onCleanup, onMount } from "solid-js"
import classNames from "classnames"
import type { Locale } from "../i18n/types"
import { t } from "../i18n/t"
import { localizedHomeHref, withLangPrefix } from "../i18n/routes"
import LanguageSwitcher from "./LanguageSwitcher"

interface Props {
  activePage: string
  lang?: Locale
  alternateLanguageHref: string
  hasLanguageEquivalent: boolean
}

const navigationPages = ["consulting", "clients", "products", "blog", "about"] as const

const linkStyles = {
  desktop: {
    base: "inline-flex items-center px-1 pt-1 border-b-2",
    active: "border-[color:var(--hover-dark)] text-gray-900",
    inactive: "border-transparent text-gray-500 hover:border-[color:var(--hover-light)] hover:text-gray-700",
  },
  mobile: {
    base: "block pl-3 pr-4 py-2 border-l-4",
    active: "border-indigo-500 text-indigo-500",
    inactive: "border-transparent text-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800",
  },
}

export default function Header(props: Props) {
  const [menuOpen, setMenuOpen] = createSignal(false)
  let mobileMenu!: HTMLDialogElement
  let menuTrigger!: HTMLButtonElement
  let desktopLinks!: HTMLDivElement

  const currentLang = (): Locale => props.lang ?? "en"
  const openMobileMenu = () => {
    menuTrigger.focus()
    mobileMenu.showModal()
    setMenuOpen(true)
  }

  onMount(() => {
    // Match Tailwind's sm breakpoint, where desktop navigation takes over.
    const desktop = window.matchMedia("(min-width: 40rem)")
    const closeMobileMenu = (event: MediaQueryListEvent) => {
      if (!event.matches || !mobileMenu.open) return
      mobileMenu.close()
      const activeLink = desktopLinks.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
      const focusTarget = activeLink ?? desktopLinks.querySelector("a")
      focusTarget?.focus()
    }
    desktop.addEventListener("change", closeMobileMenu)
    onCleanup(() => desktop.removeEventListener("change", closeMobileMenu))
  })

  const NavigationLinks = (linkProps: { variant: keyof typeof linkStyles }) => (
    <For each={navigationPages}>
      {page => {
        const isActive = () => props.activePage === page
        const styles = linkStyles[linkProps.variant]
        return (
          <a
            href={withLangPrefix(currentLang(), `/${page}`)}
            class={classNames(styles.base, isActive() ? styles.active : styles.inactive)}
            aria-current={isActive() ? "page" : undefined}
          >
            {t(currentLang(), `nav.${page}`)}
          </a>
        )
      }}
    </For>
  )

  return (
    <nav class="pt-7">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <a class="flex min-w-0 items-center" href={localizedHomeHref(currentLang())}>
            <img class="h-auto w-full max-w-[200px]" src="/images/logo.png" alt="AGYNAMIX Torsten Uhlmann" />
          </a>
          <div class={classNames("flex", props.activePage)}>
            <div ref={desktopLinks} class="hidden sm:-my-px sm:ml-6 sm:flex sm:space-x-8 text-sm md:text-base font-medium">
              <NavigationLinks variant="desktop" />
            </div>
          </div>
          <div class="-mr-2 flex shrink-0 items-center gap-3">
            <LanguageSwitcher
              lang={currentLang()}
              alternateHref={props.alternateLanguageHref}
              hasEquivalent={props.hasLanguageEquivalent}
            />
            <button
              ref={menuTrigger}
              type="button"
              class="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:bg-white focus-visible:ring-2 focus-visible:ring-indigo-500 sm:hidden"
              aria-controls="mobile-menu"
              aria-expanded={menuOpen()}
              aria-haspopup="dialog"
              aria-label={t(currentLang(), "a11y.openMainMenu")}
              onClick={openMobileMenu}
            >
              <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <dialog
        ref={mobileMenu}
        id="mobile-menu"
        class="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-auto bg-[#061324] text-center"
        aria-label={t(currentLang(), "a11y.mainMenu")}
        on:close={() => setMenuOpen(false)}
      >
        <button
          type="button"
          class="absolute right-2 top-2 p-2 rounded-md text-gray-200 focus-visible:ring-2 focus-visible:ring-indigo-400"
          aria-label={t(currentLang(), "a11y.closeMainMenu")}
          autofocus
          onClick={() => mobileMenu.close()}
        >
          <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div class="flex min-h-full flex-col items-center px-12 py-3">
          <div class="my-auto space-y-1 text-xl font-medium">
            <NavigationLinks variant="mobile" />
          </div>
        </div>
      </dialog>
    </nav>
  )
}
