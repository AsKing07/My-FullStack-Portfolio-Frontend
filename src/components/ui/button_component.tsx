import * as React from "react"
import { Slot } from "@radix-ui/themes"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Boutons en pilule. Le retour visuel arrive à l'appui (scale 0.97), pas au relâchement.
 * - default : action principale (encre pleine : noir en clair, blanc en sombre), une seule par zone.
 * - inverse : même rôle sur un champ d'encre (papier sur encre).
 * - tinted : action secondaire teintée de cobalt (la couleur de HEAD).
 * - secondary : remplissage gris.
 * - outline / ghost / link : actions discrètes.
 */
const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-[family-name:var(--font-display)] font-semibold [font-stretch:104%] tracking-[-0.004em] cursor-pointer select-none",
    "transition-[transform,background-color,color,border-color,box-shadow,opacity] duration-200 ease-[var(--ease-apple)]",
    "active:scale-[0.97] active:duration-100",
    "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
    "disabled:pointer-events-none disabled:opacity-40",
    "[&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary-fill text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary-fill)_84%,var(--head))]",
        inverse: "bg-[var(--ink-foreground)] text-[var(--ink)] hover:bg-white",
        tinted: "bg-primary/10 text-primary hover:bg-primary/15 dark:bg-primary/15 dark:hover:bg-primary/20",
        destructive: "bg-destructive text-destructive-foreground hover:bg-[color-mix(in_srgb,var(--destructive)_88%,black)]",
        outline: "border border-input bg-transparent text-foreground hover:bg-foreground/[0.04] dark:hover:bg-foreground/[0.06]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--secondary)_92%,var(--foreground))]",
        ghost: "text-foreground hover:bg-foreground/[0.06]",
        link: "text-primary underline-offset-4 hover:underline active:scale-100 active:opacity-60 rounded-md",
      },
      size: {
        default: "h-10 px-5 text-[0.9375rem] [&_svg]:size-4",
        sm: "h-8 px-3.5 text-[0.8125rem] [&_svg]:size-3.5",
        lg: "h-12 px-7 text-[1.0625rem] [&_svg]:size-[1.125rem]",
        icon: "h-9 w-9 [&_svg]:size-[1.125rem]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size }), className)}
          {...props}
        />
      )
    }

    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    )
  }
)

Button.displayName = "Button"

export { Button, buttonVariants }
