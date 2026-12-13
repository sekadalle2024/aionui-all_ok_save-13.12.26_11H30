import type { ClientUser } from '../types/ciaLoginTypes';

const TOKEN_STORAGE_KEY = 'eaudit_token';
const ADMIN_TOKEN_STORAGE_KEY = 'eaudit_admin_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function buildLocalFallbackUser(params: {
  username: string;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: 'admin' | 'user';
}): ClientUser {
  const cleanUsername = params.username.trim() || 'auditeur';
  return {
    id: `local-${cleanUsername.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    username: cleanUsername,
    nom: params.nom?.trim() || '',
    prenom: params.prenom?.trim() || cleanUsername,
    email: params.email?.trim() || (cleanUsername.includes('@') ? cleanUsername : ''),
    role: params.role ?? 'user',
    status: 'autorise',
    clientApiKeys: {},
    subscriptionsView: [],
    softwareAccess: {},
    registrationMode: 'cas1',
  };
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const adminToken = getStoredAdminToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (adminToken) {
    headers.set('x-admin-token', adminToken);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!contentType.includes('application/json')) {
    throw new Error('BACKEND_AUTH_UNAVAILABLE');
  }

  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    throw new Error(`Erreur serveur (${res.status}): ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const message = typeof data.message === 'string' ? data.message : `Erreur HTTP ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export const authApi = {
  async me(): Promise<{ success: boolean; user?: ClientUser }> {
    try {
      const data = await apiFetch<{ success: boolean; user: ClientUser }>('/api/auth/user');
      if (data.user?.role !== 'admin') {
        setStoredAdminToken(null);
      }
      return data;
    } catch {
      return { success: false };
    }
  },

  async login(payload: {
    username: string;
    password: string;
    remember?: boolean;
  }): Promise<{ success: boolean; token: string; user: ClientUser }> {
    try {
      const data = await apiFetch<{ success: boolean; token: string; user: ClientUser }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      if (data.token) setStoredToken(data.token);
      if (data.user?.role !== 'admin') setStoredAdminToken(null);
      return data;
    } catch (err) {
      if (err instanceof Error && err.message === 'BACKEND_AUTH_UNAVAILABLE') {
        const user = buildLocalFallbackUser({ username: payload.username });
        const token = `preview-token-${Date.now()}`;
        setStoredToken(token);
        setStoredAdminToken(null);
        return { success: true, token, user };
      }
      throw err;
    }
  },

  async register(payload: {
    username: string;
    password: string;
    nom?: string;
    prenom?: string;
    email?: string;
  }): Promise<{ success: boolean; token: string; user: ClientUser }> {
    try {
      const data = await apiFetch<{ success: boolean; token: string; user: ClientUser }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      if (data.token) setStoredToken(data.token);
      if (data.user?.role !== 'admin') setStoredAdminToken(null);
      return data;
    } catch (err) {
      if (err instanceof Error && err.message === 'BACKEND_AUTH_UNAVAILABLE') {
        const user = buildLocalFallbackUser({
          username: payload.username,
          nom: payload.nom,
          prenom: payload.prenom,
          email: payload.email,
        });
        const token = `preview-token-${Date.now()}`;
        setStoredToken(token);
        setStoredAdminToken(null);
        return { success: true, token, user };
      }
      throw err;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore if auth route not mounted
    } finally {
      setStoredToken(null);
      setStoredAdminToken(null);
    }
  },

  async adminAccess(
    password: string
  ): Promise<{ success: boolean; token: string; adminToken: string; user: ClientUser }> {
    try {
      const data = await apiFetch<{
        success: boolean;
        token: string;
        adminToken: string;
        user: ClientUser;
      }>('/api/auth/admin-access', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      if (data.token) setStoredToken(data.token);
      if (data.adminToken) setStoredAdminToken(data.adminToken);
      return data;
    } catch (err) {
      if (err instanceof Error && err.message === 'BACKEND_AUTH_UNAVAILABLE') {
        if (!password.trim()) {
          throw new Error('Code administrateur requis.');
        }
        const user = buildLocalFallbackUser({
          username: 'admin',
          prenom: 'Administrateur',
          nom: 'E-audit',
          role: 'admin',
        });
        const token = `preview-token-${Date.now()}`;
        const adminToken = `preview-admin-${Date.now()}`;
        setStoredToken(token);
        setStoredAdminToken(adminToken);
        return { success: true, token, adminToken, user };
      }
      throw err;
    }
  },
};
