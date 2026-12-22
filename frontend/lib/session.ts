import "server-only";
import { cookies } from "next/headers";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "ic_token";
const SESSION_MAX_AGE = 60 * 60 * 24; // Matches the API token lifetime.

type TokenPayload = { exp?: number; user?: { email?: string; admin?: boolean } };

const decodePayload = (token: string): TokenPayload | null => {
  try {
    const segment = token.split(".")[1];
    return JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
  } catch {
    return null;
  }
};

/** The raw API token, or undefined when missing or expired. */
export const getSessionToken = async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return undefined;
  const payload = decodePayload(token);
  if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) return undefined;
  return token;
};

export const setSessionToken = async (token: string) => {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
};

export const clearSession = async () => {
  (await cookies()).delete(SESSION_COOKIE);
};

/**
 * Who is signed in, for rendering decisions only. The signature isn't checked
 * here; the API verifies the token on every request that matters.
 */
export const getSessionUser = async (): Promise<SessionUser | null> => {
  const token = await getSessionToken();
  const payload = token ? decodePayload(token) : null;
  if (!payload?.user?.email) return null;
  return { email: payload.user.email, admin: Boolean(payload.user.admin) };
};
