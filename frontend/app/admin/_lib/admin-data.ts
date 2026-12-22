import "server-only";
import { errorMessage } from "@/lib/http-client";
import { getSessionToken, getSessionUser } from "@/lib/session";
import type { Order, OrderStatus } from "@/lib/types";

/**
 * The session token when the visitor is an admin, otherwise null. The admin
 * layout shows the sign-in screen in that case; pages render in parallel with
 * the layout, so they check too and bail out before calling the API.
 */
export const getAdminToken = async () => {
  const [token, user] = await Promise.all([getSessionToken(), getSessionUser()]);
  return token && user?.admin ? token : null;
};

/** Run every loader; return the data, or the first error as a message to show. */
export const loadAll = async <T extends readonly unknown[]>(
  loaders: { [K in keyof T]: Promise<T[K]> },
  fallback: string
): Promise<{ data: T; error: null } | { data: null; error: string }> => {
  try {
    return { data: (await Promise.all(loaders)) as unknown as T, error: null };
  } catch (error) {
    return { data: null, error: errorMessage(error, fallback) };
  }
};

/** Orders an admin still has to move along: not yet shipped and not cancelled. */
export const NEEDS_ACTION: OrderStatus[] = ["pending", "confirmed", "processing"];

export const LOW_STOCK = 5;

export const newestFirst = (a: Order, b: Order) =>
  new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime();
