"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth_store";
import { clearPostLoginRedirect, getPostLoginRedirect, rememberPostLoginRedirect } from "@/lib/postLoginRedirect";
import { usePathname, useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading_spinner";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { cn } from "@/lib/utils";
import { User } from "@/types/User/User";
import { Suspense } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { SidebarProvider } from "@/providers/SidebarContext";
import { useSidebar } from "@/hooks/useSidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayoutContent = ({ children }: DashboardLayoutProps) => {
  const { isAuthenticated, user, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const { isCollapsed, isMobile } = useSidebar();

  // Au premier rendu côté client, le store persistant renvoie encore son état initial
  // (isAuthenticated = false) le temps de l'hydratation React : sans cette attente, un
  // chargement direct d'une page du dashboard redirigeait à tort vers le login.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated || authLoading) return;
    
    // Pages accessibles sans authentification
    const publicPages = ["/dashboard/login", "/dashboard/forgot-password", "/dashboard/reset-password"];
    const isPublicPage = publicPages.includes(pathname);
    
    
    if (!isAuthenticated && !isPublicPage) {
      // Mémorise la page demandée (ex: consentement OAuth MCP) pour y revenir après connexion
      rememberPostLoginRedirect(pathname + window.location.search);
      router.replace("/dashboard/login");
    } else if (isAuthenticated && pathname === "/dashboard/login") {
      router.replace(getPostLoginRedirect());
    } else if (isAuthenticated) {
      clearPostLoginRedirect();
    }
  }, [hydrated, isAuthenticated, authLoading, pathname, router]);

  if (!hydrated || authLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-muted">
        <div className="flex flex-col items-center gap-3" role="status">
          <div className="h-7 w-7 animate-spin rounded-full border-[2.5px] border-foreground/15 border-t-foreground/60" aria-hidden="true"></div>
          <p className="type-footnote text-muted-foreground">Chargement…</p>
        </div>
      </div>
    );
  }

  // Pages accessibles sans authentification
  const publicPages = ["/dashboard/login", "/dashboard/forgot-password", "/dashboard/reset-password"];
  const isPublicPage = publicPages.includes(pathname);

  // Si on est sur une page publique et pas authentifié, on affiche le contenu
  if (!isAuthenticated && isPublicPage) {
    return (
      <Suspense fallback={<LoadingSpinner />}>
        {children}
      </Suspense>
    );
  }

  // Si on n'est pas authentifié et pas sur une page publique, on redirige vers login
  if (!isAuthenticated) {
    return null;
  }

  const authUser: User = user!;

  return (
    <div className="flex min-h-screen w-full bg-muted">
      <DashboardSidebar user={authUser} />
      <div className={cn(
        "flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-300 ease-[var(--ease-out-quint)]",
        !isMobile && (isCollapsed ? "lg:ml-18" : "lg:ml-68")
      )}>
        <DashboardHeader user={authUser} />
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-12 pt-4 md:px-8 md:pt-6">
          <Suspense fallback={
            <div className="flex items-center justify-center h-full">
              <LoadingSpinner />
            </div>
          }>
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <ErrorBoundary>
      <SidebarProvider>
        <DashboardLayoutContent>
          {children}
        </DashboardLayoutContent>
      </SidebarProvider>
    </ErrorBoundary>
  );
}