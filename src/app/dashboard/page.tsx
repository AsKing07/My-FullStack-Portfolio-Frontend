"use client";
import { useProjects } from "@/hooks/useProjects";
import { useBlog } from "@/hooks/useBlogPost";
import { useExperiences } from "@/hooks/useExperience";
import { useEducations } from "@/hooks/useEducations";
import { useUser } from "@/hooks/useUser";
import { BookOpen, Briefcase, GraduationCap, FileText, Folder, ChevronRight, Plus, ExternalLink, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge_component";
import { Button } from "@/components/ui/button_component";
import { Reveal } from "@/components/ui/motion";
import Image from "next/image";

export default function DashboardHome() {
  const { projects, loading: loadingProj, error: errorProj } = useProjects();
  const { posts, loading: loadingBlog, error: errorBlog } = useBlog();
  const { experiences, loading: loadingExp, error: errorExp } = useExperiences();
  const { educations, loading: loadingEdu, error: errorEdu } = useEducations();
  const { user, loading: loadingUser, error: errorUser } = useUser();

  const isLoading = loadingProj || loadingBlog || loadingExp || loadingEdu || loadingUser;
  const error = errorProj || errorBlog || errorExp || errorEdu || errorUser;

  if (isLoading) {
    return (
      <div className="w-full" role="status" aria-label="Chargement du tableau de bord">
        <div className="mb-8 space-y-3">
          <div className="skeleton h-10 w-72 max-w-full" />
          <div className="skeleton h-5 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="surface-card h-[124px] p-5">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="skeleton mt-4 h-7 w-14" />
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="surface-card h-64" />
          ))}
        </div>
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="surface-card mx-auto max-w-lg p-6 text-center" role="alert">
        <p className="type-headline">Impossible de charger le tableau de bord</p>
        <p className="type-callout mt-1 text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Bienvenue sur votre dashboard</h1>
          <p className="type-callout mt-2 text-muted-foreground">Vue d’ensemble de votre activité et de vos contenus.</p>
        </div>
        <Button variant="secondary" asChild className="self-start sm:self-auto">
          <Link href="/">
            Accéder au site
            <ExternalLink aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {/* Statistiques principales */}
      <section aria-label="Statistiques" className="mb-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Folder} label="Projets" value={projects?.length ?? 0} link="/dashboard/projects" index={0} />
          <StatCard icon={FileText} label="Articles" value={posts?.length ?? 0} link="/dashboard/blog" index={1} />
          <StatCard icon={Briefcase} label="Expériences" value={experiences?.length ?? 0} link="/dashboard/experiences" index={2} />
          <StatCard icon={GraduationCap} label="Formations" value={educations?.length ?? 0} link="/dashboard/education" index={3} />
        </div>
      </section>

      {/* Derniers contenus */}
      <section className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <RecentList
          title="Derniers projets"
          icon={Folder}
          allHref="/dashboard/projects"
          emptyLabel="Aucun projet."
          items={(projects ?? []).slice(0, 4).map((proj) => ({
            key: String(proj.id),
            label: proj.title,
            href: `/dashboard/projects/${proj.slug}`,
          }))}
        />
        <RecentList
          title="Derniers articles"
          icon={BookOpen}
          allHref="/dashboard/blog"
          emptyLabel="Aucun article."
          items={(posts ?? []).slice(0, 4).map((post) => ({
            key: String(post.id),
            label: post.title,
            href: `/dashboard/blog/${post.slug}`,
          }))}
        />
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Profil rapide */}
        <div className="surface-card p-5">
          <h2 className="type-headline mb-4">Profil rapide</h2>
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10">
                {user.avatarUrl ? (
                  <Image
                    width={140}
                    height={140}
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <span className="type-title3 text-primary" aria-hidden="true">{user.name.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="type-headline truncate">{user.name}</p>
                <p className="type-footnote truncate text-muted-foreground">{user.email}</p>
                <div className="mt-2 flex gap-2">
                  <Badge variant="secondary">{user.role || "Utilisateur"}</Badge>
                </div>
              </div>
            </div>
          ) : (
            <p className="type-callout text-muted-foreground">Aucune info utilisateur.</p>
          )}
        </div>

        {/* Actions rapides */}
        <div className="surface-card p-5">
          <h2 className="type-headline mb-4">Actions rapides</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="tinted" size="sm" asChild>
              <Link href="/dashboard/projects/new">
                <Plus aria-hidden="true" />
                Nouveau projet
              </Link>
            </Button>
            <Button variant="tinted" size="sm" asChild>
              <Link href="/dashboard/blog/new">
                <Plus aria-hidden="true" />
                Nouvel article
              </Link>
            </Button>
            <Button variant="secondary" size="sm" asChild>
              <Link href="/dashboard/blog-agent">
                <Sparkles aria-hidden="true" />
                Agent de blog
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

type IconType = LucideIcon;

// Composant carte statistique
function StatCard({ icon: Icon, label, value, link, index }: { icon: IconType; label: string; value: number; link: string; index: number }) {
  return (
    <Reveal delay={index * 0.06}>
      <Link
        href={link}
        className="surface-card surface-interactive flex h-full flex-col gap-4 p-5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
      >
        <div className="flex items-center justify-between">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <ChevronRight className="h-4 w-4 text-tertiary-foreground" aria-hidden="true" />
        </div>
        <div>
          <p className="type-title1 tabular-nums">{value ?? "--"}</p>
          <p className="type-footnote mt-1 text-muted-foreground">{label}</p>
        </div>
      </Link>
    </Reveal>
  );
}

function RecentList({
  title,
  icon: Icon,
  allHref,
  emptyLabel,
  items,
}: {
  title: string;
  icon: IconType;
  allHref: string;
  emptyLabel: string;
  items: { key: string; label: string; href: string }[];
}) {
  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <h2 className="type-headline flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          {title}
        </h2>
        <Link href={allHref} className="link-chevron type-footnote">
          Voir tout
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="surface-card flex-1 overflow-hidden">
        {items.length > 0 ? (
          <ul className="divide-y divide-hairline">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.06] focus-visible:bg-foreground/[0.05] focus-visible:outline-none"
                >
                  <span className="type-callout truncate">{item.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-callout px-5 py-6 text-muted-foreground">{emptyLabel}</p>
        )}
      </div>
    </div>
  );
}
