/**
 * API base URL.
 * - Local dev: http://localhost:8000 (direct to FastAPI)
 * - Vercel: same-origin (empty) → next.config rewrites proxy to BACKEND_PROXY_URL
 */
function sanitizeUrl(url: string | undefined): string {
  return (url ?? "").replace(/[\r\n\t]/g, "").trim().replace(/\/$/, "");
}

function resolveApiUrl(): string {
  const configured = sanitizeUrl(process.env.NEXT_PUBLIC_API_URL);

  // Browser on HTTPS: never call HTTP backends (mixed content). Use Vercel proxy.
  if (typeof window !== "undefined") {
    if (window.location.protocol === "https:") {
      if (!configured || configured.startsWith("http://")) return "";
    }
    if (configured) return configured;
    return "";
  }

  // SSR on Vercel: fetch via deployment URL so rewrites apply.
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return configured || sanitizeUrl(process.env.BACKEND_PROXY_URL) || "http://localhost:8000";
}

const API_URL = resolveApiUrl();

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function setToken(token: string) {
  localStorage.setItem("access_token", token);
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API error");
  }
  return res.json();
}

export { API_URL };
