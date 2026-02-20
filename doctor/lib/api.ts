/**
 * Premier Care API Client
 * Uses HttpOnly cookies for auth - no tokens in localStorage.
 * Connects to backend at NEXT_PUBLIC_API_URL (default http://localhost:5000/api)
 */

const API_BASE = typeof window !== 'undefined' ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api') : 'http://localhost:5000/api';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AuthUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  [key: string]: unknown;
}

export interface LoginResponse {
  user: AuthUser;
  expiresIn: string;
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  let res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  });
  if (res.status === 401) {
    const refreshed = await fetch(`${API_BASE}/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include',
    });
    if (refreshed.ok) {
      res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        credentials: 'include',
      });
    }
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Request failed: ${res.status}`);
  }
  return json as ApiResponse<T>;
}

export const api = {
  get: <T>(url: string) => apiRequest<T>(url, { method: 'GET' }),
  post: <T>(url: string, body?: unknown) =>
    apiRequest<T>(url, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(url: string, body?: unknown) =>
    apiRequest<T>(url, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(url: string) => apiRequest<T>(url, { method: 'DELETE' }),
};

export async function login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
  return api.post<LoginResponse>('/auth/login', { email, password });
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    /* ignore */
  }
}

export async function checkAuth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
    if (res.status === 401) return false;
    const json = await res.json();
    return !!json?.success;
  } catch {
    return false;
  }
}

export async function getMe(): Promise<AuthUser | null> {
  try {
    const res = await api.get<AuthUser>('/auth/me');
    return res.success && res.data ? res.data : null;
  } catch {
    return null;
  }
}

export interface NotificationItem {
  _id: string;
  user: string;
  title?: string;
  body?: string;
  message?: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
  [key: string]: unknown;
}

export async function getNotifications(unreadOnly?: boolean): Promise<NotificationItem[]> {
  const url = unreadOnly ? '/notifications?unreadOnly=true' : '/notifications';
  const res = await api.get<NotificationItem[]>(url);
  return Array.isArray(res.data) ? res.data : [];
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.put(`/notifications/${id}/read`, {});
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.put('/notifications/read-all', {});
}

export async function updateNotificationPreferences(prefs: Record<string, unknown>): Promise<void> {
  await api.post('/notifications/preferences', prefs);
}
