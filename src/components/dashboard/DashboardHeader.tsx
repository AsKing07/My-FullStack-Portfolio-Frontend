'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Check, ChevronRight, ExternalLink, Laptop, Moon, Sun } from 'lucide-react';
import { DropdownMenu } from '@radix-ui/themes';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button_component';
import { User } from '@/types/User/User';
import { useSidebar } from '@/hooks/useSidebar';
import { cn } from '@/lib/utils';
import { findActiveNavItem } from './navigation';

interface DashboardHeaderProps {
  user: User;
}

const themeOptions = [
  { value: 'light', label: 'Clair', icon: Sun },
  { value: 'dark', label: 'Sombre', icon: Moon },
  { value: 'system', label: 'Système', icon: Laptop },
] as const;

/** Libellés des sous-pages : « new » → « Nouveau », identifiant → « Modifier ». */
function subPageLabel(segment: string) {
  if (segment === 'new') return 'Nouveau';
  if (segment === 'authorize') return 'Autorisation';
  return 'Modifier';
}

export default function DashboardHeader(_props: DashboardHeaderProps) {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const { toggle, isMobile } = useSidebar();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeItem = useMemo(() => findActiveNavItem(pathname), [pathname]);
  const subSegment = useMemo(() => {
    if (!activeItem) return undefined;
    const rest = pathname.slice(activeItem.path.length).split('/').filter(Boolean);
    return rest.length > 0 ? subPageLabel(rest[rest.length - 1]) : undefined;
  }, [activeItem, pathname]);

  const ThemeIcon = themeOptions.find((option) => option.value === theme)?.icon ?? Laptop;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-14 items-center justify-between gap-3 px-4 material-chrome transition-[box-shadow] duration-300 md:px-6',
        scrolled ? 'shadow-[0_1px_0_var(--hairline)]' : 'shadow-[0_1px_0_transparent]'
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {isMobile && (
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Ouvrir le menu" className="-ml-1.5">
            <span aria-hidden="true" className="flex w-[18px] flex-col gap-[5px]">
              <span className="h-[1.5px] w-full rounded-full bg-current" />
              <span className="h-[1.5px] w-full rounded-full bg-current" />
            </span>
          </Button>
        )}
        <nav aria-label="Fil d’Ariane" className="flex min-w-0 items-center gap-1 type-headline">
          {activeItem && subSegment ? (
            <>
              <Link href={activeItem.path} className="truncate text-muted-foreground transition-colors hover:text-foreground">
                {activeItem.name}
              </Link>
              <ChevronRight className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
              <span className="truncate" aria-current="page">{subSegment}</span>
            </>
          ) : (
            <span className="truncate" aria-current="page">{activeItem?.name ?? 'Tableau de bord'}</span>
          )}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="sm" asChild className="hidden text-muted-foreground hover:text-foreground sm:inline-flex">
          <a href="/" target="_blank" rel="noopener noreferrer">
            Voir le site
            <ExternalLink aria-hidden="true" />
          </a>
        </Button>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            <Button variant="ghost" size="icon" aria-label="Apparence" className="text-muted-foreground hover:text-foreground">
              <ThemeIcon aria-hidden="true" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end" variant="soft" color="gray" sideOffset={6} className="min-w-40">
            <DropdownMenu.Label>Apparence</DropdownMenu.Label>
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <DropdownMenu.Item key={value} onSelect={() => setTheme(value)} className="flex items-center gap-2">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {theme === value && <Check className="h-4 w-4 text-primary" aria-label="sélectionné" />}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
