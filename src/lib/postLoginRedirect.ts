/**
 * Page du dashboard à rouvrir après la connexion (ex: page de consentement OAuth MCP,
 * dont l'URL contient la demande d'autorisation à ne pas perdre).
 */
const KEY = "postLoginRedirect";

export const rememberPostLoginRedirect = (path: string) => {
  if (path.startsWith("/dashboard/")) sessionStorage.setItem(KEY, path);
};

/** Cible après connexion : la page mémorisée si c'est bien une page du dashboard, sinon l'accueil du dashboard. */
export const getPostLoginRedirect = (): string => {
  const path = typeof window !== "undefined" ? sessionStorage.getItem(KEY) : null;
  return path && path.startsWith("/dashboard/") && !path.startsWith("/dashboard/login") ? path : "/dashboard";
};

export const clearPostLoginRedirect = () => sessionStorage.removeItem(KEY);
