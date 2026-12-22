import "server-only";

const trimSlash = (url: string) => url.replace(/\/+$/, "");

/**
 * Base URL for API calls. Every API call runs on the server (server components
 * and server actions), so on Vercel we talk to the backend service directly
 * through its binding instead of looping back through the public /api proxy.
 */
export const API_BASE_URL = process.env.INTELLICART_BACKEND_URL
  ? `${trimSlash(process.env.INTELLICART_BACKEND_URL)}/v1`
  : trimSlash(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/v1");
