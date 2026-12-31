"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button_component"
import { cn } from "@/lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("Nav")
  const { setTheme, resolvedTheme } = useTheme()
  // Le thème n'est connu qu'au montage : avant, on garde le libellé du rendu serveur.
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  const isDark = mounted && resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("relative text-muted-foreground hover:text-foreground", className)}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? t("switchToLight") : t("switchToDark")}
    >
      <Sun className="rotate-0 scale-100 transition-transform duration-300 ease-[var(--ease-out-quint)] dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute rotate-90 scale-0 transition-transform duration-300 ease-[var(--ease-out-quint)] dark:rotate-0 dark:scale-100" />
    </Button>
  )
}
