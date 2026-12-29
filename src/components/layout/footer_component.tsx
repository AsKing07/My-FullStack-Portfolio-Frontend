"use client"

import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Github, Linkedin, Mail, Globe, Twitter } from "lucide-react"
import { useUser } from "@/hooks/useUser"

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
    <footer className="surface-grouped border-t border-hairline">
      <div className="container py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs space-y-2">
            <p className="type-headline text-foreground">Charbel Sonon</p>
            <p className="type-footnote text-muted-foreground">
              {t('builtWith')} {name}.
            </p>
          </div>

          <nav aria-label={t('explore')} className="space-y-3">
            <h2 className="type-footnote font-semibold text-foreground">{t('explore')}</h2>
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-4 md:grid-cols-2">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="type-footnote text-muted-foreground transition-colors hover:text-foreground hover:underline underline-offset-2"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-3">
            <h2 className="type-footnote font-semibold text-foreground">{t('connect')}</h2>
            <ul className="flex items-center gap-2">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground transition-[color,background-color,transform] duration-200 hover:bg-foreground/[0.09] hover:text-foreground active:scale-95"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/contact"
                  aria-label={t('contact')}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground transition-[color,background-color,transform] duration-200 hover:bg-foreground/[0.09] hover:text-foreground active:scale-95"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-hairline pt-6">
          <p className="type-caption text-tertiary-foreground">
            © {new Date().getFullYear()} {name}. {t('rights')}
          </p>
        </div>
      </div>
    </footer>
  )
}
