"use client"

import { useState, useCallback, useMemo, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { useTranslations } from "next-intl"
import { AnimatePresence, motion, type PanInfo } from "framer-motion"
import { Link, usePathname } from "@/i18n/navigation"
import NextLink from "next/link"
import { ChevronDown, ChevronRight, LayoutDashboard, X } from "lucide-react"
import { DropdownMenu } from "@radix-ui/themes"
import { Button } from "@/components/ui/button_component"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth_store"
import { ThemeToggle } from "../ui/theme_toggle"
import { LanguageSwitcher } from "../ui/language_switcher"
import { springs } from "../ui/motion"

interface NavigationItem {
  name: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
  children?: NavigationItem[]
}

interface HeaderProps {
  className?: string
  showAuthButton?: boolean
  navigation?: NavigationItem[]
}

/** Projection d'élan (fonction de décélération d'Apple) : où le geste s'arrêterait si on le laissait filer. */
function projectMomentum(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate)
}

/** Bord de défilement : le filet sous la barre n'apparaît que quand du contenu passe dessous. */
function useScrolled(threshold = 4) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [threshold])
  return scrolled
}

function useMobileMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const openMenu = useCallback(() => setIsOpen(true), [])
  const closeMenu = useCallback(() => {
    setIsOpen(false)
    buttonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu()
    }
    document.addEventListener("keydown", onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    // Focus sur le premier lien, sans attendre la fin de l'animation
    const firstFocusable = panelRef.current?.querySelector<HTMLElement>("a, button")
    firstFocusable?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, closeMenu])

  return { isOpen, openMenu, closeMenu, panelRef, buttonRef }
}

export function Header({ className = "", showAuthButton = true, navigation }: HeaderProps) {
  const t = useTranslations("Nav")
  const pathname = usePathname()
  const { isAuthenticated } = useAuthStore()
  const { isOpen, openMenu, closeMenu, panelRef, buttonRef } = useMobileMenu()
  const scrolled = useScrolled()
  // Le menu mobile est rendu dans <body> : le flou de la barre (backdrop-filter) ferait
  // sinon de l'en-tête le repère des éléments « fixed », et le panneau y serait enfermé.
  const [portalReady, setPortalReady] = useState(false)
  useEffect(() => setPortalReady(true), [])
  const [hovered, setHovered] = useState<string | null>(null)

  const navigationItems: NavigationItem[] = useMemo(() => navigation ?? [
    { name: t('home'), href: "/" },
    { name: t('about'), href: "/about" },
    { name: t('experience'), href: "/experience" },
    { name: t('education'), href: "/education" },
    { name: t('certifications'), href: "/certifications" },
    { name: t('projects'), href: "/projects" },
    { name: t('devStats'), href: "/github-stats" },
    { name: t('blog'), href: "/blog" },
    { name: t('contact'), href: "/contact" },
  ], [navigation, t])

  // Sous-ensemble affiché directement sur grand écran ; le reste est regroupé sous « Plus »
  const moreHrefs = useMemo(() => ["/certifications", "/github-stats"], [])
  // Accueil : le nom ; Contact : le bouton à droite. Le reste se lit dans l'ordre du parcours.
  const mainNavItems = useMemo(
    () => navigationItems.filter((item) => !moreHrefs.includes(item.href) && item.href !== "/" && item.href !== "/contact"),
    [navigationItems, moreHrefs]
  )
  const moreNavItems = useMemo(() => navigationItems.filter((item) => moreHrefs.includes(item.href)), [navigationItems, moreHrefs])

  const isActive = useCallback(
    (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)),
    [pathname]
  )
  const isMoreActive = moreNavItems.some((item) => isActive(item.href))

  // La pastille suit le survol, puis revient sur la page active
  const pillTarget = hovered ?? (mainNavItems.find((item) => isActive(item.href))?.href ?? (isMoreActive ? "more" : null))

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const panelWidth = panelRef.current?.offsetWidth ?? 360
    const projected = info.offset.x + projectMomentum(info.velocity.x)
    if (projected > panelWidth * 0.45) closeMenu()
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full material-chrome transition-[box-shadow] duration-300",
        scrolled ? "shadow-[0_1px_0_var(--hairline)]" : "shadow-[0_1px_0_transparent]",
        className
      )}
      role="banner"
    >
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-full focus:bg-card focus:px-4 focus:py-2 focus:text-sm"
      >
        {t('skipToContent')}
      </a>
      <div className="container flex h-14 items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-md text-foreground transition-opacity active:opacity-60"
          aria-label={t('logoAriaLabel')}
        >
          {/* HEAD : le nœud du présent, repris du graphe du parcours */}
          <span aria-hidden="true" className="relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--head)] transition-transform duration-300 ease-[var(--ease-out-quint)] group-hover:scale-110">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--head)]" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-[1.0625rem] font-[780] tracking-[-0.02em] [font-stretch:118%]">
            Charbel Sonon
          </span>
        </Link>

        {/* Navigation grand écran */}
        <nav
          className="hidden lg:flex items-center"
          aria-label={t('mainNavAriaLabel')}
          onMouseLeave={() => setHovered(null)}
        >
          {mainNavItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHovered(item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 items-center px-3 text-[0.875rem] font-medium tracking-[-0.006em] transition-colors duration-200",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {pillTarget === item.href && (
                  <motion.span
                    layoutId="nav-branch"
                    aria-hidden="true"
                    className={cn("absolute inset-x-3 bottom-3 h-0.5 rounded-full", active && !hovered ? "bg-foreground" : "bg-foreground/35")}
                    transition={springs.snappy}
                  />
                )}
                <span className="relative">{item.name}</span>
              </Link>
            )
          })}

          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <button
                type="button"
                onMouseEnter={() => setHovered("more")}
                className={cn(
                  "relative flex h-14 items-center gap-1 px-3 text-[0.875rem] font-medium tracking-[-0.006em] transition-colors duration-200 cursor-pointer",
                  isMoreActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                aria-label={t('moreNavAriaLabel')}
              >
                {pillTarget === "more" && (
                  <motion.span
                    layoutId="nav-branch"
                    aria-hidden="true"
                    className={cn("absolute inset-x-3 bottom-3 h-0.5 rounded-full", isMoreActive && !hovered ? "bg-foreground" : "bg-foreground/35")}
                    transition={springs.snappy}
                  />
                )}
                <span className="relative">{t('more')}</span>
                <ChevronDown className="relative h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="center" variant="soft" color="gray" sideOffset={8} className="min-w-48">
              {moreNavItems.map((item) => (
                <DropdownMenu.Item key={item.href} asChild>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={cn(isActive(item.href) && "font-semibold")}
                  >
                    {item.name}
                  </Link>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageSwitcher className="hidden sm:flex" />
          <ThemeToggle />
          {showAuthButton && isAuthenticated && (
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <NextLink href="/dashboard">{t('dashboard')}</NextLink>
            </Button>
          )}
          <Button size="sm" asChild className="ml-1 hidden sm:inline-flex">
            <Link href="/contact" aria-current={isActive("/contact") ? "page" : undefined}>
              {t('contact')}
            </Link>
          </Button>

          <Button
            ref={buttonRef}
            variant="ghost"
            size="icon"
            onClick={openMenu}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? t('closeMenu') : t('openMenu')}
            className="lg:hidden"
          >
            <span aria-hidden="true" className="flex w-[18px] flex-col gap-[5px]">
              <span className="h-[1.5px] w-full rounded-full bg-current" />
              <span className="h-[1.5px] w-full rounded-full bg-current" />
            </span>
          </Button>
        </div>
      </div>

      {/* Menu mobile : panneau qui suit le doigt et se ferme d'un geste vers la droite */}
      {portalReady && createPortal(
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="scrim"
              className="lg:hidden fixed inset-0 z-40 bg-[var(--scrim)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.28, 0.11, 0.32, 1] }}
              onClick={closeMenu}
              aria-hidden="true"
            />
            <motion.div
              key="panel"
              ref={panelRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-menu-title"
              className="lg:hidden fixed inset-y-2 right-2 z-50 flex w-[min(24rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-[1.75rem] material-sheet text-foreground touch-pan-y"
              initial={{ x: "105%" }}
              animate={{ x: 0 }}
              exit={{ x: "105%" }}
              transition={springs.default}
              drag="x"
              dragDirectionLock
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.04, right: 0.9 }}
              dragTransition={{ bounceStiffness: 400, bounceDamping: 40 }}
              onDragEnd={handleDragEnd}
            >
              <div className="flex items-center justify-between px-5 pb-2 pt-4">
                <h2 id="mobile-menu-title" className="type-title3">
                  {t('mobileMenuTitle')}
                </h2>
                <Button variant="secondary" size="icon" onClick={closeMenu} aria-label={t('closeMenu')} className="h-8 w-8">
                  <X className="!size-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
                <nav aria-label={t('mobileNavAriaLabel')} className="overflow-hidden rounded-2xl bg-card/80 dark:bg-white/[0.04]">
                  {navigationItems.map((item) => {
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMenu}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center justify-between px-4 py-3 text-[1.0625rem] transition-colors active:bg-foreground/[0.06]",
                          active ? "font-semibold text-foreground" : "text-foreground"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={cn("h-2 w-2 rounded-full", active ? "bg-[var(--head)]" : "bg-foreground/15")}
                          />
                          {item.name}
                        </span>
                        <ChevronRight className="h-4 w-4 text-tertiary-foreground" aria-hidden="true" />
                      </Link>
                    )
                  }).reduce<React.ReactNode[]>((acc, el, index) => {
                    if (index > 0) acc.push(<div key={`sep-${index}`} className="ml-4 h-px bg-hairline" aria-hidden="true" />)
                    acc.push(el)
                    return acc
                  }, [])}
                </nav>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-card/80 px-4 py-2.5 dark:bg-white/[0.04]">
                  <span className="type-callout text-muted-foreground">{t('language')}</span>
                  <LanguageSwitcher />
                </div>

                {showAuthButton && isAuthenticated && (
                  <Button variant="tinted" asChild className="mt-4 w-full">
                    <NextLink href="/dashboard" onClick={closeMenu}>
                      <LayoutDashboard aria-hidden="true" />
                      {t('dashboard')}
                    </NextLink>
                  </Button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
      )}
    </header>
  )
}

export type { HeaderProps, NavigationItem }
