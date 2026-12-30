// src/app/dashboard/projects/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useProjects } from "@/hooks/useProjects";

import { Button } from "@/components/ui/button_component";
import { Input } from "@/components/ui/form/input_component";
import { Badge } from "@/components/ui/badge_component";
import { DropdownMenu } from "@radix-ui/themes";
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  ArrowUpDown,
  Star,
  FolderOpen,
} from "lucide-react";
import { Checkbox } from "@radix-ui/themes";
import { useToast } from "@/hooks/useToast";

import { Project } from "@/types/Project/Project";
import { ProjectRequest } from "@/types/Project/ProjectRequest";
import { cn, formatDate } from "@/lib/utils";
import Image from "next/image";

export default function ProjectsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof Project>("startDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const {
    projects,
    loading,
    error,
    fetchProjects: refetch,
    deleteProject,
    deleteProjects,
    updateProject,
  } = useProjects();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const handleSort = (field: keyof Project) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProjects(projects?.map((project) => project.id) || []);
    } else {
      setSelectedProjects([]);
    }
  };

  const handleSelectProject = (projectId: string, checked: boolean) => {
    if (checked) {
      setSelectedProjects((prev) => [...prev, projectId]);
    } else {
      setSelectedProjects((prev) => prev.filter((id) => id !== projectId));
    }
  };

  const handleDelete = async (projectId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce projet ?")) {
      try {
        await deleteProject(projectId);

        if (!error) {
          toast.success("Projet supprimé avec succès");
        } else {
          toast.error("Erreur lors de la suppression du projet");
        }
      } catch (error) {
        toast.error("Erreur lors de la suppression du projet");
      }
    }
  };

  const handleToggleFeatured = async (project: Project, featured: boolean) => {
    try {
      const projectR: ProjectRequest = {
        ...project,
        featured: !featured,
      };
      await updateProject(project.id, projectR);
      if (!error) {
        toast.success(
          `Le projet a été ${
            featured ? "retiré des" : "ajouté aux"
          } projets mis en avant`
        );
      } else {
        toast.error("Erreur lors de la mise à jour du projet");
      }

      refetch();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour du projet");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProjects.length === 0) return;

    if (
      confirm(
        `Êtes-vous sûr de vouloir supprimer ${selectedProjects.length} projet(s) ?`
      )
    ) {
      try {
        await deleteProjects(selectedProjects);
        if (!error) {
          toast.success(
            `${selectedProjects.length} projet(s) supprimé(s) avec succès`
          );

          setSelectedProjects([]);
          refetch();
        } else {
          toast.error("Erreur lors de la suppression des projets");
        }
      } catch (error) {
        toast.error("Erreur lors de la suppression des projets");
      }
    }
  };

  // Extraire toutes les catégories uniques par id
  const categories = projects
    ? Array.from(
        new Map(
          projects
            .map((project) => project.category)
            .filter(Boolean)
            .map((category) => [category?.id, category])
        ).values()
      )
    : [];

  const filteredProjects =
    projects?.filter((project) => {
      const matchesSearch =
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        !categoryFilter || project.category?.name === categoryFilter;

      return matchesSearch && matchesCategory;
    }) || [];

  const sortedProjects = [...filteredProjects].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];

    if (typeof aValue === "string" && typeof bValue === "string") {
      if (sortDirection === "asc") {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    }

    if (sortDirection === "asc") {
      if (aValue === undefined) return -1;
      if (bValue === undefined) return 1;
      return aValue > bValue ? 1 : -1;
    } else {
      if (aValue === undefined) return 1;
      if (bValue === undefined) return -1;
      return aValue < bValue ? 1 : -1;
    }
  });

  const statusLabel: Record<string, string> = {
    PUBLISHED: "Publié",
    DRAFT: "Brouillon",
    ARCHIVED: "Archivé",
    IN_PROGRESS: "En cours",
    PLANNED: "Prévu",
    COMPLETED: "Terminé",
  };
  const statusVariant = (status: string) =>
    status === "PUBLISHED" || status === "COMPLETED"
      ? "success"
      : status === "IN_PROGRESS"
      ? "default"
      : status === "DRAFT" || status === "PLANNED"
      ? "secondary"
      : "outline";

  const ariaSort = (field: keyof Project) =>
    sortField === field ? (sortDirection === "asc" ? "ascending" : "descending") : "none";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Gestion des Projets</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Gérez vos projets, modifiez ou supprimez du contenu
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/projects/new")} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouveau Projet
        </Button>
      </div>

      {/* Barre d'outils : recherche, filtres, actions groupées */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label="Rechercher des projets"
              placeholder="Rechercher des projets..."
              className="rounded-full pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {selectedProjects.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={loading}
              className="self-start md:self-auto"
            >
              <Trash2 aria-hidden="true" />
              Supprimer ({selectedProjects.length})
            </Button>
          )}
        </div>

        {categories.length > 0 && (
          <div
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
            role="group"
            aria-label="Filtrer par catégorie"
          >
            <FilterChip active={!categoryFilter} onClick={() => setCategoryFilter(null)}>
              Toutes les catégories
            </FilterChip>
            {categories.map((category) => (
              <FilterChip
                key={category?.id}
                active={categoryFilter === category?.name}
                onClick={() => setCategoryFilter(category?.name ?? null)}
              >
                {category?.name}
              </FilterChip>
            ))}
          </div>
        )}
      </div>

      <div className="surface-card overflow-hidden">
        {loading ? (
          <div className="divide-y divide-hairline" role="status" aria-label="Chargement des projets">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                <div className="skeleton h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-1/3" />
                  <div className="skeleton h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-12 text-center" role="alert">
            <p className="type-callout text-destructive">
              Une erreur est survenue lors du chargement des projets
            </p>
          </div>
        ) : sortedProjects.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
              <FolderOpen className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Aucun projet trouvé</p>
            <p className="type-callout mt-1 text-muted-foreground">
              Modifiez la recherche ou créez un nouveau projet.
            </p>
            <Button
              variant="tinted"
              size="sm"
              className="mt-5"
              onClick={() => router.push("/dashboard/projects/new")}
            >
              <Plus aria-hidden="true" />
              Nouveau Projet
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-hairline">
                  <th scope="col" className="w-12 py-3 pl-5 pr-2">
                    <Checkbox
                      aria-label="Sélectionner tous les projets"
                      checked={
                        selectedProjects.length > 0 &&
                        selectedProjects.length === filteredProjects.length
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th scope="col" className="w-14 px-2 py-3">
                    <span className="sr-only">Image</span>
                  </th>
                  <th scope="col" aria-sort={ariaSort("title")} className="px-3 py-3">
                    <SortButton onClick={() => handleSort("title")}>Titre</SortButton>
                  </th>
                  <th scope="col" className="type-footnote px-3 py-3 font-medium text-muted-foreground">
                    Catégorie
                  </th>
                  <th scope="col" aria-sort={ariaSort("startDate")} className="px-3 py-3">
                    <SortButton onClick={() => handleSort("startDate")}>Date</SortButton>
                  </th>
                  <th scope="col" className="type-footnote hidden px-3 py-3 font-medium text-muted-foreground lg:table-cell">
                    Technologies
                  </th>
                  <th scope="col" className="type-footnote px-3 py-3 font-medium text-muted-foreground">
                    Statut
                  </th>
                  <th scope="col" className="py-3 pl-3 pr-5 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {sortedProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-foreground/[0.03]"
                  >
                    <td className="py-3 pl-5 pr-2 align-middle">
                      <Checkbox
                        aria-label={`Sélectionner ${project.title}`}
                        checked={selectedProjects.includes(project.id)}
                        onCheckedChange={(checked) =>
                          handleSelectProject(project.id, checked as boolean)
                        }
                      />
                    </td>
                    <td className="px-2 py-3 align-middle">
                      {project.image ? (
                        <div className="h-10 w-10 overflow-hidden rounded-lg border border-hairline">
                          <Image
                            width={48}
                            height={48}
                            src={project.image}
                            alt={project.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-foreground/[0.05]" aria-hidden="true" />
                      )}
                    </td>
                    <td className="max-w-[320px] px-3 py-3 align-middle">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => router.push(`/dashboard/projects/${project.slug}`)}
                          className="type-callout truncate text-left font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:underline cursor-pointer"
                        >
                          {project.title}
                        </button>
                        {project.featured && (
                          <Star
                            className="h-3.5 w-3.5 shrink-0 fill-current text-warning"
                            aria-label="Mis en avant"
                          />
                        )}
                      </div>
                      <p className="type-footnote line-clamp-1 text-muted-foreground">
                        {project.description}
                      </p>
                    </td>
                    <td className="type-footnote px-3 py-3 align-middle text-muted-foreground">
                      {project.category?.name}
                    </td>
                    <td className="type-footnote whitespace-nowrap px-3 py-3 align-middle tabular-nums text-muted-foreground">
                      {project.startDate && formatDate(project.startDate)}
                      {project.endDate && ` - ${formatDate(project.endDate)}`}
                    </td>
                    <td className="hidden px-3 py-3 align-middle lg:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {project.technologies &&
                          project.technologies
                            .split(",")
                            .slice(0, 2)
                            .map((tech) => (
                              <Badge key={tech.trim()} variant="secondary">
                                {tech.trim()}
                              </Badge>
                            ))}

                        {project.technologies &&
                          project.technologies.split(",").length > 2 && (
                            <Badge variant="outline" className="tabular-nums">
                              +{project.technologies.split(",").length - 2}
                            </Badge>
                          )}
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <Badge variant={statusVariant(project.status)}>
                        {statusLabel[project.status]}
                      </Badge>
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right align-middle">
                      <DropdownMenu.Root
                        open={openMenuId === project.id}
                        onOpenChange={(open) =>
                          setOpenMenuId(open ? project.id : null)
                        }
                      >
                        <DropdownMenu.Trigger>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions pour ${project.title}`}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <MoreHorizontal aria-hidden="true" />
                          </Button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Content align="end" variant="soft" color="gray" sideOffset={4} className="min-w-48">
                          <DropdownMenu.Item
                            className="flex items-center gap-2"
                            onSelect={() => {
                              setOpenMenuId(null); // ferme le menu
                              router.push(
                                `/dashboard/projects/${project.slug}`
                              );
                            }}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Voir
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            className="flex items-center gap-2"
                            onSelect={() => {
                              setOpenMenuId(null); // ferme le menu
                              router.push(
                                `/dashboard/projects/${project.slug}`
                              );
                            }}
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                            Modifier
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            className="flex items-center gap-2"
                            onSelect={() =>
                              handleToggleFeatured(
                                project,
                                project.featured || false
                              )
                            }
                          >
                            <Star className="h-4 w-4" aria-hidden="true" />
                            {project.featured
                              ? "Retirer des favoris"
                              : "Mettre en avant"}
                          </DropdownMenu.Item>
                          <DropdownMenu.Separator />
                          <DropdownMenu.Item
                            color="red"
                            className="flex items-center gap-2"
                            onSelect={() => handleDelete(project.id)}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            Supprimer
                          </DropdownMenu.Item>
                        </DropdownMenu.Content>
                      </DropdownMenu.Root>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-8 shrink-0 cursor-pointer rounded-full px-3.5 text-[0.8125rem] font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.97]",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
        active
          ? "bg-foreground text-background"
          : "bg-foreground/[0.05] text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function SortButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="type-footnote -mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
    >
      {children}
      <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}
