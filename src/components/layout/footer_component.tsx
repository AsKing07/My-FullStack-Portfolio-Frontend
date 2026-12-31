"use client"

import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { ArrowUpRight, Github, Linkedin, Globe, Twitter } from "lucide-react"
import { useUser } from "@/hooks/useUser"

/** Pied de page : un champ d'encre où le tronc du graphe se termine sur HEAD. */
export function Footer() {
  const t = useTranslations('Footer')
  const nav = useTranslations('Nav')
  const { user } = useUser()

  const exploreLinks = [
    { name: nav('about'), href: "/about" },
    { name: nav('experience'), href: "/experience" },
    { name: nav('education'), href: "/education" },
    { name: nav('certifications'), href: "/certifications" },
    { name: nav('projects'), href: "/projects" },
    { name: nav('devStats'), href: "/github-stats" },
    { name: nav('blog'), href: "/blog" },
    { name: nav('contact'), href: "/contact" },
  ]

  const socialLinks = [
    user?.github && { href: user.github, label: t('github'), icon: Github },
    user?.linkedin && { href: user.linkedin, label: t('linkedin'), icon: Linkedin },
    user?.twitter && { href: user.twitter, label: t('twitter'), icon: Twitter },
    user?.website && { href: user.website, label: t('website'), icon: Globe },
  ].filter(Boolean) as { href: string; label: string; icon: typeof Github }[]

  const name = user?.name || "Charbel SONON"

  return (
    <footer className="surface-ink">
      <div className="container pb-10 pt-16 sm:pt-20">
        {/* Le tronc arrive sur HEAD */}
        <div aria-hidden="true" className="lane-head flex items-center gap-0">
          <span className="h-0.5 flex-1 rounded-full bg-[var(--ink-foreground)]/80" />
          <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--head)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--head)]" />
          </span>
        </div>

        <div className="mt-10 grid gap-12 md:grid-cols-[1.4fr_1fr_auto]">
          <div className="max-w-md">
            <p className="font-[family-name:var(--font-display)] text-[clamp(1.75rem,3.4vw,2.5rem)] font-[780] leading-[1.02] tracking-[-0.03em] [font-stretch:120%]">
              Charbel Sonon
            </p>
            <p className="type-callout mt-3 text-[var(--ink-muted)]">{t('tagline')}</p>
            <Link
              href="/contact"
              className="type-headline mt-6 inline-flex items-center gap-1.5 text-[var(--ink-foreground)] underline decoration-[var(--ink-foreground)]/30 underline-offset-[0.3em] transition-[text-decoration-color] hover:decoration-[var(--ink-foreground)]"
            >
              {t('writeMe')}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <nav aria-label={t('explore')}>
            <h2 className="type-data text-[var(--ink-muted)]">{t('explore')}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="type-callout text-[var(--ink-foreground)]/85 transition-colors hover:text-[var(--ink-foreground)] hover:underline"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {socialLinks.length > 0 && (
            <div>
              <h2 className="type-data text-[var(--ink-muted)]">{t('connect')}</h2>
              <ul className="mt-4 flex items-center gap-2">
                {socialLinks.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-[var(--ink-foreground)]/85 transition-[color,background-color,transform] duration-200 hover:bg-white/10 hover:text-[var(--ink-foreground)] active:scale-95"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="type-caption text-[var(--ink-muted)]">
            © {new Date().getFullYear()} {name}. {t('rights')}
          </p>
          <p className="type-caption text-[var(--ink-muted)]">
            {t('builtWith')} {name}.
          </p>
        </div>
      </div>
    </footer>
  )
}
