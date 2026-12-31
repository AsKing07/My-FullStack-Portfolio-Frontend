"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, Plus, Sparkles } from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useBlog } from "@/hooks/useBlogPost";
import { useExperiences } from "@/hooks/useExperience";
import { useEducations } from "@/hooks/useEducations";
import { useUser } from "@/hooks/useUser";
import { useContacts } from "@/hooks/useContact";
import { Button } from "@/components/ui/button_component";
import { Reveal } from "@/components/ui/motion";
import { cn, formatDateShort } from "@/lib/utils";
import { ContactStatus } from "@/types/Contact/Contact";
import { PostStatus } from "@/types/BlogPost/BlogPost";

/** Une ligne « à traiter » : un compte, ce qu'il manque, où aller. */
interface TodoItem {
  key: string;
  count: number;
  label: string;
  hint: string;
  href: string;
  tone: "head" | "warning";
}

const blank = (value?: string | null) => !value || value.trim().length === 0;

/** Statut lisible d'un contenu, en étiquette de référence. */
function StatusTag({ status }: { status: string }) {
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    PUBLISHED: "Publié",
    ARCHIVED: "Archivé",
    IN_PROGRESS: "En cours",
    PLANNED: "Prévu",
    COMPLETED: "Terminé",
  };
  return (
    <span className={cn("ref-tag shrink-0", status === "PUBLISHED" && "ref-tag-solid")}>{labels[status] ?? status}</span>
  );
}

export default function DashboardHome() {
  const { projects, loading: loadingProj, error: errorProj } = useProjects();
  const { posts, loading: loadingBlog, error: errorBlog } = useBlog();
  const { experiences, loading: loadingExp, error: errorExp } = useExperiences();
  const { educations, loading: loadingEdu, error: errorEdu } = useEducations();
  const { user, loading: loadingUser, error: errorUser } = useUser();
  const { contacts } = useContacts();

  const isLoading = loadingProj || loadingBlog || loadingExp || loadingEdu || loadingUser;
  const error = errorProj || errorBlog || errorExp || errorEdu || errorUser;

  // Ce qui demande une action, calculé à partir des contenus déjà chargés.
  const todos = useMemo<TodoItem[]>(() => {
    const unread = contacts.filter((c) => c.status === ContactStatus.UNREAD || !c.read).length;
    const drafts = (posts ?? []).filter((p) => p.status === PostStatus.DRAFT).length;
    const projectsNoFr = (projects ?? []).filter((p) => blank(p.titleFr) || blank(p.descriptionFr)).length;
    const projectsNoImage = (projects ?? []).filter((p) => blank(p.image)).length;
    const expNoFr = (experiences ?? []).filter((e) => blank(e.titleFr) || (!blank(e.description) && blank(e.descriptionFr))).length;
    const eduNoFr = (educations ?? []).filter((e) => blank(e.degreeFr)).length;
    const postsNoFr = (posts ?? []).filter((p) => blank(p.titleFr) || blank(p.contentFr)).length;
    return [
      { key: "unread", count: unread, label: unread > 1 ? "messages non lus" : "message non lu", hint: "Boîte de réception", href: "/dashboard/contact", tone: "head" as const },
      { key: "drafts", count: drafts, label: drafts > 1 ? "brouillons d'article" : "brouillon d'article", hint: "À relire puis publier", href: "/dashboard/blog", tone: "head" as const },
      { key: "projectsNoFr", count: projectsNoFr, label: projectsNoFr > 1 ? "projets sans version française complète" : "projet sans version française complète", hint: "Titre ou description FR vide", href: "/dashboard/projects", tone: "warning" as const },
      { key: "projectsNoImage", count: projectsNoImage, label: projectsNoImage > 1 ? "projets sans image" : "projet sans image", hint: "La liste publique affiche alors des initiales", href: "/dashboard/projects", tone: "warning" as const },
      { key: "postsNoFr", count: postsNoFr, label: postsNoFr > 1 ? "articles sans version française" : "article sans version française", hint: "Titre ou contenu FR vide", href: "/dashboard/blog", tone: "warning" as const },
      { key: "expNoFr", count: expNoFr, label: expNoFr > 1 ? "expériences à traduire" : "expérience à traduire", hint: "Intitulé ou description FR vide", href: "/dashboard/experiences", tone: "warning" as const },
      { key: "eduNoFr", count: eduNoFr, label: eduNoFr > 1 ? "formations à traduire" : "formation à traduire", hint: "Intitulé du diplôme FR vide", href: "/dashboard/education", tone: "warning" as const },
    ].filter((item) => item.count > 0);
  }, [contacts, posts, projects, experiences, educations]);

  if (isLoading) {
    return (
      <div className="w-full" role="status" aria-label="Chargement du tableau de bord">
        <div className="mb-10 space-y-3">
          <div className="skeleton h-10 w-72 max-w-full" />
          <div className="skeleton h-5 w-96 max-w-full" />
        </div>
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="surface-card h-72" />
          <div className="surface-card h-72" />
        </div>
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="surface-card mx-auto max-w-lg p-6" role="alert">
        <p className="type-headline">Impossible de charger le tableau de bord</p>
        <p className="type-callout mt-1 text-destructive">{error}</p>
        <Button variant="outline" className="mt-5" onClick={() => window.location.reload()}>
          Réessayer
        </Button>
      </div>
    );
  }

  const firstName = user?.name?.split(" ")[0];
  const counts = [
    { label: "Projets", value: projects?.length ?? 0, href: "/dashboard/projects" },
    { label: "Articles", value: posts?.length ?? 0, href: "/dashboard/blog" },
    { label: "Expériences", value: experiences?.length ?? 0, href: "/dashboard/experiences" },
    { label: "Formations", value: educations?.length ?? 0, href: "/dashboard/education" },
  ];

  const byUpdate = <T extends { updatedAt: Date }>(list: T[]) =>
    [...list].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);

  return (
    <div className="w-full">
      {/* En-tête : salutation et créations rapides */}
      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="type-title1">{firstName ? `Bonjour, ${firstName}` : "Tableau de bord"}</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            {todos.length === 0
              ? "Rien n'attend : tout le contenu est à jour."
              : `${todos.length} point${todos.length > 1 ? "s" : ""} à traiter, du plus urgent au plus anodin.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/dashboard/projects/new">
              <Plus aria-hidden="true" />
              Nouveau projet
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/blog/new">
              <Plus aria-hidden="true" />
              Nouvel article
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href="/dashboard/blog-agent">
              <Sparkles aria-hidden="true" />
              Agent de blog
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <a href="/" target="_blank" rel="noopener noreferrer">
              Voir le site
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        {/* À traiter */}
        <Reveal as="section" className="min-w-0" immediate>
          <h2 className="type-headline mb-3">À traiter</h2>
          {todos.length === 0 ? (
            <div className="surface-card flex items-center gap-4 p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                <Check className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="type-headline">Tout est en ordre</p>
                <p className="type-callout text-muted-foreground">
                  Aucun message non lu, aucun brouillon, toutes les traductions sont remplies.
                </p>
              </div>
            </div>
          ) : (
            <ul className="surface-card divide-y divide-hairline overflow-hidden">
              {todos.map((todo) => (
                <li key={todo.key}>
                  <Link
                    href={todo.href}
                    className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.05] focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        "flex h-10 min-w-10 items-center justify-center rounded-full px-2 font-[family-name:var(--font-display)] text-[1.0625rem] font-[750] tabular-nums",
                        todo.tone === "head" ? "bg-[var(--head)] text-white dark:text-[#0b0e14]" : "bg-warning/12 text-warning"
                      )}
                    >
                      {todo.count}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-callout block font-semibold text-foreground">{todo.label}</span>
                      <span className="type-footnote block text-muted-foreground">{todo.hint}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-tertiary-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {/* Contenus récents */}
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <RecentList
              title="Projets modifiés récemment"
              allHref="/dashboard/projects"
              emptyLabel="Aucun projet pour l'instant."
              createHref="/dashboard/projects/new"
              createLabel="Créer le premier projet"
              items={byUpdate(projects ?? []).map((p) => ({
                key: String(p.id),
                label: p.title,
                href: `/dashboard/projects/${p.slug}`,
                status: p.status,
                date: formatDateShort(p.updatedAt, "fr"),
              }))}
            />
            <RecentList
              title="Articles modifiés récemment"
              allHref="/dashboard/blog"
              emptyLabel="Aucun article pour l'instant."
              createHref="/dashboard/blog/new"
              createLabel="Écrire le premier article"
              items={byUpdate(posts ?? []).map((p) => ({
                key: String(p.id),
                label: p.title,
                href: `/dashboard/blog/${p.slug}`,
                status: p.status,
                date: formatDateShort(p.updatedAt, "fr"),
              }))}
            />
          </div>
        </Reveal>

        {/* Inventaire */}
        <Reveal as="section" delay={0.06} immediate>
          <h2 className="type-headline mb-3">Inventaire</h2>
          <dl className="surface-card divide-y divide-hairline overflow-hidden">
            {counts.map((c) => (
              <div key={c.label}>
                <Link
                  href={c.href}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.05] focus-visible:outline-none"
                >
                  <dt className="type-callout text-muted-foreground">{c.label}</dt>
                  <dd className="font-[family-name:var(--font-display)] text-[1.375rem] font-[750] leading-none tabular-nums text-foreground">
                    {c.value}
                  </dd>
                </Link>
              </div>
            ))}
          </dl>
          <p className="type-footnote mt-3 px-1 text-muted-foreground">
            Les compétences, catégories et certifications se gèrent depuis la barre latérale.
          </p>
        </Reveal>
      </div>
    </div>
  );
}

function RecentList({
  title,
  allHref,
  emptyLabel,
  createHref,
  createLabel,
  items,
}: {
  title: string;
  allHref: string;
  emptyLabel: string;
  createHref: string;
  createLabel: string;
  items: { key: string; label: string; href: string; status: string; date: string }[];
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="type-headline">{title}</h2>
        <Link href={allHref} className="link-chevron type-footnote shrink-0">
          Tout voir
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
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.05] focus-visible:outline-none"
                >
                  <span className="min-w-0 flex-1">
                    <span className="type-callout block truncate text-foreground">{item.label}</span>
                    <span className="type-footnote block text-tertiary-foreground tabular-nums">Modifié le {item.date}</span>
                  </span>
                  <StatusTag status={item.status} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-6">
            <p className="type-callout text-muted-foreground">{emptyLabel}</p>
            <Button asChild size="sm" variant="outline" className="mt-4">
              <Link href={createHref}>
                <Plus aria-hidden="true" />
                {createLabel}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
