import {
  LayoutDashboard,
  FileText,
  Mail,
  User,
  FileCode,
  Briefcase,
  Shapes,
  GraduationCap,
  Code,
  Award,
  Bot,
  Sparkles,
  Plug,
  BookOpen,
  type LucideIcon,
} from 'lucide-react';

export interface DashboardNavItem {
  path: string;
  name: string;
  icon: LucideIcon;
}

export interface DashboardNavGroup {
  title?: string;
  items: DashboardNavItem[];
}

/** Navigation du tableau de bord, partagée par la barre latérale et le titre de la barre du haut. */
export const dashboardNavGroups: DashboardNavGroup[] = [
  {
    items: [
      { path: '/dashboard', name: 'Vue d’ensemble', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Contenu',
    items: [
      { path: '/dashboard/projects', name: 'Projets', icon: FileCode },
      { path: '/dashboard/experiences', name: 'Expériences', icon: Briefcase },
      { path: '/dashboard/skills', name: 'Compétences', icon: Code },
      { path: '/dashboard/categories', name: 'Catégories', icon: Shapes },
      { path: '/dashboard/education', name: 'Formation', icon: GraduationCap },
      { path: '/dashboard/certifications', name: 'Certifications', icon: Award },
      { path: '/dashboard/blog', name: 'Blog', icon: FileText },
    ],
  },
  {
    title: 'Échanges',
    items: [
      { path: '/dashboard/contact', name: 'Messages', icon: Mail },
      { path: '/dashboard/chatbot', name: 'Chatbot', icon: Bot },
      { path: '/dashboard/blog-agent', name: 'Agent Blog', icon: Sparkles },
    ],
  },
  {
    title: 'Compte',
    items: [
      { path: '/dashboard/profile', name: 'Profil', icon: User },
      { path: '/dashboard/mcp', name: 'Accès MCP', icon: Plug },
      { path: '/dashboard/documentation', name: 'Documentation', icon: BookOpen },
    ],
  },
];

export function isNavItemActive(itemPath: string, pathname: string) {
  if (itemPath === '/dashboard') return pathname === '/dashboard';
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

/** Élément de navigation correspondant à la page courante (le plus précis). */
export function findActiveNavItem(pathname: string): DashboardNavItem | undefined {
  return dashboardNavGroups
    .flatMap((group) => group.items)
    .filter((item) => isNavItemActive(item.path, pathname))
    .sort((a, b) => b.path.length - a.path.length)[0];
}
