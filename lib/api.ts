// Client for the rust-web-api (Loco) auth endpoints.
// Spec: https://api.russjohnson09.com/api-docs/openapi.json

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://api.russjohnson09.com";

const TOKEN_KEY = "rust_web_api_token";

export interface LoginResponse {
  token: string;
  pid: string;
  name: string;
  is_verified: boolean;
}

export interface CurrentResponse {
  pid: string;
  name: string;
  email: string;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string | null,
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { error?: string; description?: string };
      detail = data.description ?? data.error ?? detail;
    } catch {
      // keep the status text
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

/** Register: creates the user and triggers a verification email. */
export async function signup(
  name: string,
  email: string,
  password: string,
): Promise<void> {
  await request("POST", "/api/auth/register", { name, email, password });
}

/** Login: returns the JWT + user info. Store via saveToken(). */
export function login(email: string, password: string): Promise<LoginResponse> {
  return request("POST", "/api/auth/login", { email, password });
}

/** Request a password-reset email. Always succeeds server-side. */
export async function forgotPassword(email: string): Promise<void> {
  await request("POST", "/api/auth/forgot", { email });
}

/** Consume a reset token (from the email link) and set a new password. */
export async function resetPassword(
  token: string,
  password: string,
): Promise<void> {
  await request("POST", "/api/auth/reset", { token, password });
}

/** Consume an email-verification token (from the welcome email link). */
export async function verifyEmail(token: string): Promise<void> {
  await request("GET", `/api/auth/verify/${encodeURIComponent(token)}`);
}

/** Fetch the user behind a stored JWT. Throws 401 when expired/absent. */
export function currentUser(token: string): Promise<CurrentResponse> {
  return request("GET", "/api/auth/current", undefined, token);
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** Token embedded in the URL fragment, e.g. /reset#<token>. */
export function tokenFromHash(hash: string): string {
  return hash.startsWith("#") ? hash.slice(1) : hash;
}
