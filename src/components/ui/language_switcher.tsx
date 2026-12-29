"use client"

import { useId } from "react"
import { motion } from "framer-motion"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { cn } from "@/lib/utils"
import { springs } from "@/components/ui/motion"

const localeLabels: Record<string, string> = {
  en: "EN",
  fr: "FR",
}

/** Contrôle segmenté : la pastille glisse d'une langue à l'autre avec un ressort sans rebond. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Nav")
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams()
  const indicatorId = useId()

  const switchLocale = (nextLocale: string) => {
    if (nextLocale === locale) return
    router.replace(
      // @ts-expect-error -- pathname comes from next-intl's typed navigation, params are passed through as-is
      { pathname, params },
      { locale: nextLocale }
    )
  }

  return (
    <div
      className={cn("relative flex items-center rounded-full bg-foreground/[0.06] p-0.5", className)}
      role="group"
      aria-label={t("languageSwitcherAriaLabel")}
    >
      {routing.locales.map((loc) => {
        const active = loc === locale
        return (
          <button
            key={loc}
            type="button"
            onClick={() => switchLocale(loc)}
            aria-pressed={active}
            className={cn(
              "relative h-7 min-w-9 rounded-full px-2.5 text-xs font-semibold tracking-[0.02em] cursor-pointer transition-colors duration-200",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={`locale-thumb-${indicatorId}`}
                className="absolute inset-0 rounded-full bg-segment-thumb shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)]"
                transition={springs.snappy}
              />
            )}
            <span className="relative">{localeLabels[loc]}</span>
          </button>
        )
      })}
    </div>
  )
}
