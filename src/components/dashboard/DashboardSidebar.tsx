'use client';
import { useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { LogOut, PanelLeft, X } from 'lucide-react';
import { Tooltip } from '@radix-ui/themes';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { User as UserType } from '@/types/User/User';
import { useAuthStore } from '@/stores/auth_store';
import { useSidebar } from '@/hooks/useSidebar';
import { useContacts } from '@/hooks/useContact';
import { useBlog } from '@/hooks/useBlogPost';
import { ContactStatus } from '@/types/Contact/Contact';
import { PostStatus } from '@/types/BlogPost/BlogPost';
import { springs } from '@/components/ui/motion';
import { dashboardNavGroups, isNavItemActive, type DashboardNavItem } from './navigation';

interface DashboardSidebarProps {
  user: UserType;
}

interface SidebarBadge {
  count: number;
  label: string;
}

/** Projection d'élan (fonction de décélération d'Apple). */
function projectMomentum(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

function NavRow({
  item,
  active,
  compact,
  badge,
  onNavigate,
}: {
  item: DashboardNavItem;
  active: boolean;
  compact: boolean;
  badge?: SidebarBadge;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const link = (
    <Link
      href={item.path}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={compact ? item.name : undefined}
      className={cn(
        'group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[0.875rem] font-medium tracking-[-0.006em] transition-colors duration-150',
        active
          ? 'text-primary-foreground'
          : 'text-foreground/85 hover:bg-foreground/[0.05] active:bg-foreground/[0.08]',
        compact && 'justify-center px-0'
      )}
    >
      {active && (
        <motion.span
          layoutId="dashboard-nav-selection"
          className="absolute inset-0 rounded-lg bg-primary-fill"
          transition={springs.snappy}
        />
      )}
      <Icon
        className={cn('relative h-[1.125rem] w-[1.125rem] shrink-0', active ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground')}
        aria-hidden="true"
      />
      {!compact && <span className="relative flex-1 truncate">{item.name}</span>}
      {badge && badge.count > 0 && (
        <span
          aria-label={badge.label}
          title={badge.label}
          className={cn(
            'relative tabular-nums',
            compact
              ? 'absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive'
              : cn(
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[0.6875rem] font-bold',
                  active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-[var(--head)] text-white dark:text-[#0b0e14]'
                )
          )}
        >
          {compact ? null : badge.count}
        </span>
      )}
    </Link>
  );

  return compact ? (
    <Tooltip content={item.name} side="right" delayDuration={150}>
      {link}
    </Tooltip>
  ) : (
    link
  );
}

export default function DashboardSidebar({ user }: DashboardSidebarProps) {
  const { logout } = useAuthStore();
  const { isCollapsed, isMobile, toggle, collapse } = useSidebar();
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement>(null);

  const { contacts } = useContacts();
  const { posts } = useBlog();

  const badges = useMemo<Record<string, SidebarBadge>>(() => {
    const unread = contacts.filter((contact) => contact.status === ContactStatus.UNREAD || !contact.read).length;
    const drafts = posts.filter((post) => post.status === PostStatus.DRAFT).length;
    return {
      '/dashboard/contact': { count: unread, label: `${unread} message${unread > 1 ? 's' : ''} non lu${unread > 1 ? 's' : ''}` },
      '/dashboard/blog': { count: drafts, label: `${drafts} brouillon${drafts > 1 ? 's' : ''}` },
    };
  }, [contacts, posts]);

  const compact = !isMobile && isCollapsed;
  const closeOnMobile = isMobile ? collapse : undefined;

  const content = (
    <>
      <div className={cn('flex h-14 shrink-0 items-center gap-2 px-3', compact ? 'justify-center' : 'justify-between')}>
        {!compact && (
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1 transition-opacity hover:opacity-80">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[var(--head)]">
              <span className="h-2 w-2 rounded-full bg-[var(--head)]" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-[family-name:var(--font-display)] text-[0.9375rem] font-[780] tracking-[-0.01em] [font-stretch:115%]">Charbel Sonon</span>
              <span className="block truncate text-[0.6875rem] font-medium text-muted-foreground">Tableau de bord</span>
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={toggle}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground active:scale-95 cursor-pointer"
          aria-label={isMobile ? 'Fermer le menu' : isCollapsed ? 'Afficher la barre latérale' : 'Réduire la barre latérale'}
        >
          {isMobile ? <X className="h-[1.125rem] w-[1.125rem]" /> : <PanelLeft className="h-[1.125rem] w-[1.125rem]" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4" aria-label="Navigation du tableau de bord">
        {dashboardNavGroups.map((group, index) => (
          <div key={group.title ?? index} className={cn(index > 0 && 'mt-5')}>
            {group.title &&
              (compact ? (
                <div className="mx-auto mb-2 h-px w-6 bg-hairline" aria-hidden="true" />
              ) : (
                <h3 className="mb-1 px-2.5 text-[0.6875rem] font-semibold tracking-[0.02em] text-tertiary-foreground">
                  {group.title}
                </h3>
              ))}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavRow
                  key={item.path}
                  item={item}
                  active={isNavItemActive(item.path, pathname)}
                  compact={compact}
                  badge={badges[item.path]}
                  onNavigate={closeOnMobile}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-hairline p-3">
        <div className={cn('flex items-center gap-2.5', compact && 'flex-col')}>
          <Link
            href="/dashboard/profile"
            onClick={closeOnMobile}
            className={cn('flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-foreground/[0.05]', compact && 'flex-none')}
            aria-label={compact ? `Profil de ${user.name}` : undefined}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
              {user.avatarUrl ? (
                <Image width={32} height={32} src={user.avatarUrl} alt="" className="h-8 w-8 object-cover" />
              ) : (
                user.name.charAt(0)
              )}
            </span>
            {!compact && (
              <span className="min-w-0">
                <span className="block truncate text-[0.8125rem] font-semibold">{user.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
              </span>
            )}
          </Link>
          <form action={logout}>
            <Tooltip content="Déconnexion" side={compact ? 'right' : 'top'}>
              <button
                type="submit"
                aria-label="Déconnexion"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:scale-95 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </Tooltip>
          </form>
        </div>
      </div>
    </>
  );

  // Mobile : panneau qui suit le doigt, se ferme d'un geste vers la gauche
  if (isMobile) {
    const handleDragEnd = (_: unknown, info: PanInfo) => {
      const width = panelRef.current?.offsetWidth ?? 300;
      if (-(info.offset.x + projectMomentum(info.velocity.x)) > width * 0.45) collapse();
    };

    return (
      <AnimatePresence>
        {!isCollapsed && (
          <>
            <motion.div
              key="sidebar-scrim"
              className="fixed inset-0 z-40 bg-[var(--scrim)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={collapse}
              aria-hidden="true"
            />
            <motion.aside
              key="sidebar-panel"
              ref={panelRef}
              className="fixed inset-y-2 left-2 z-50 flex w-[min(18rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-[1.5rem] material-sheet text-foreground touch-pan-y"
              initial={{ x: '-105%' }}
              animate={{ x: 0 }}
              exit={{ x: '-105%' }}
              transition={springs.default}
              drag="x"
              dragDirectionLock
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.9, right: 0.04 }}
              onDragEnd={handleDragEnd}
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-hairline material-thick text-foreground',
        'transition-[width] duration-300 ease-[var(--ease-out-quint)]',
        compact ? 'w-18' : 'w-68'
      )}
    >
      {content}
    </aside>
  );
}
