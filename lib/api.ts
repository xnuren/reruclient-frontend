/**
 * Client for the separate reru-auth backend (server/, default port 4000).
 * Configure with NEXT_PUBLIC_API_URL; defaults to http://localhost:4000.
 * Requests always send credentials so the httpOnly session cookie works.
 *
 * Auth is magic-link based: requestMagicLink emails a sign-in link;
 * clicking it establishes the session server-side and redirects back here.
 */

import { encryptEmailForAuth } from "./email-encryption";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");

export type AuthIntent = "login" | "signup";

export type AuthUser = {
  id: string;
  email: string;
  createdAt: string;
};

export class ApiError extends Error {
  code: string;
  status: number;
  retryAfterSeconds?: number;

  constructor(
    message: string,
    code: string,
    status: number,
    extra?: { retryAfterSeconds?: number },
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
  }
}

type ErrorBody = {
  error?: {
    code?: string;
    message?: string;
    retryAfterSeconds?: number;
  };
};

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...init,
    });
  } catch {
    throw new ApiError(
      "Could not reach the auth server. Is the backend running?",
      "NETWORK_ERROR",
      0,
    );
  }

  const body = (await response.json().catch(() => null)) as
    | (T & ErrorBody)
    | null;

  if (!response.ok) {
    throw new ApiError(
      body?.error?.message ?? "Request failed. Please try again.",
      body?.error?.code ?? "REQUEST_FAILED",
      response.status,
      { retryAfterSeconds: body?.error?.retryAfterSeconds },
    );
  }

  return body as T;
}

type MagicLinkResult = { ok: true; expiresInSeconds: number; devMagicLink?: string };

/**
 * Encrypts the email Adyen-style (JWE to the backend's public cert,
 * as in the main reru + goapi validator) so the plaintext address
 * never travels in the request body.
 */
async function encryptEmail(email: string): Promise<string> {
  try {
    return await encryptEmailForAuth(email);
  } catch {
    throw new ApiError(
      "Couldn't encrypt your email. Please try again.",
      "ENCRYPTION_FAILED",
      0,
    );
  }
}

/** Emails a temporary sign-in link. `devMagicLink` only in backend dev mode. */
export async function requestMagicLink(
  email: string,
  turnstileToken: string,
  intent: AuthIntent,
  rememberMe: boolean,
): Promise<MagicLinkResult> {
  const encryptedEmail = await encryptEmail(email);
  return apiRequest("/api/auth/magic-link/request", {
    method: "POST",
    body: JSON.stringify({ email: encryptedEmail, turnstileToken, intent, rememberMe }),
  });
}

/** Resends the sign-in link during the "check your email" stage (cooldown-limited). */
export async function resendMagicLink(
  email: string,
  intent: AuthIntent,
  rememberMe: boolean,
): Promise<MagicLinkResult> {
  const encryptedEmail = await encryptEmail(email);
  return apiRequest("/api/auth/magic-link/resend", {
    method: "POST",
    body: JSON.stringify({ email: encryptedEmail, intent, rememberMe }),
  });
}

/**
 * Returns the signed-in user via Better Auth's get-session
 * (200 with a null body when signed out), or null on any failure.
 */
export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const data = await apiRequest<{ user: AuthUser } | null>(
      "/api/auth/get-session",
    );
    return data?.user ?? null;
  } catch {
    return null;
  }
}

export function logout(): Promise<{ success: boolean }> {
  return apiRequest("/api/auth/sign-out", { method: "POST" });
}
