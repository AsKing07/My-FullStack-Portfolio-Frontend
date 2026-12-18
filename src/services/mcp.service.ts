import apiClient from './apiClient';

export type McpAccess = 'READ' | 'READ_WRITE';

export interface McpApiToken {
  id: string;
  name: string;
  tokenPrefix: string;
  access: McpAccess;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface McpCreatedToken extends McpApiToken {
  /** Jeton en clair : renvoyé une seule fois par l'API, jamais stocké côté serveur */
  token: string;
}

export interface McpGrant {
  id: string;
  clientId: string;
  clientName: string | null;
  access: McpAccess;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface McpConsentRequest {
  clientName: string;
  clientUri: string | null;
  redirectUri: string;
  redirectHost: string;
  scopes: string[];
  registeredAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const McpService = {
  async getInfo(): Promise<{ mcpUrl: string; scopes: string[] }> {
    const res = await apiClient.get<ApiEnvelope<{ mcpUrl: string; scopes: string[] }>>('/mcp/info');
    return res.data.data;
  },

  async listTokens(): Promise<McpApiToken[]> {
    const res = await apiClient.get<ApiEnvelope<McpApiToken[]>>('/mcp/tokens');
    return res.data.data;
  },

  async createToken(input: { name: string; access: McpAccess; expiresInDays: number | null }): Promise<McpCreatedToken> {
    const res = await apiClient.post<ApiEnvelope<McpCreatedToken>>('/mcp/tokens', input);
    return res.data.data;
  },

  async revokeToken(id: string): Promise<void> {
    await apiClient.patch(`/mcp/tokens/${id}/revoke`);
  },

  async listGrants(): Promise<McpGrant[]> {
    const res = await apiClient.get<ApiEnvelope<McpGrant[]>>('/mcp/grants');
    return res.data.data;
  },

  async revokeGrant(id: string): Promise<void> {
    await apiClient.patch(`/mcp/grants/${id}/revoke`);
  },

  async getConsentRequest(request: string): Promise<McpConsentRequest> {
    const res = await apiClient.get<ApiEnvelope<McpConsentRequest>>('/mcp/oauth/request', { params: { request } });
    return res.data.data;
  },

  async submitDecision(input: { request: string; approve: boolean; allowWrite?: boolean }): Promise<string> {
    const res = await apiClient.post<ApiEnvelope<{ redirectUrl: string }>>('/mcp/oauth/decision', input);
    return res.data.data.redirectUrl;
  },
};

/** Extrait le message d'erreur renvoyé par l'API (format { message }) */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const data = (error as { response?: { data?: { message?: string; error?: string } } })?.response?.data;
  return data?.message || data?.error || fallback;
};
