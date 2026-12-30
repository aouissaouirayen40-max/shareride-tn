const envBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (!envBase) return p;
  return `${envBase}${p}`;
}

type Json = Record<string, unknown>;

export async function api<T = Json>(
  path: string,
  options: RequestInit & { body?: Json; auth?: boolean } = {}
): Promise<T> {
  const { body, auth = true, headers: h, ...rest } = options;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(h as HeadersInit),
  };

  const token = typeof window !== "undefined" ? localStorage.getItem("shareride_token") : null;
  if (auth && token) (headers as Record<string, string>).Authorization = `Bearer ${token}`;

  const res = await fetch(apiUrl(path), {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : rest.body,
  });

  const text = await res.text();
  let data: unknown = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const o = data as { message?: string; details?: string };
    throw new Error(o.message || o.details || res.statusText || "Erreur API");
  }
  return data as T;
}
