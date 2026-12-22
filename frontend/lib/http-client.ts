import "server-only";
import { API_BASE_URL } from "./config";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    options?: ErrorOptions
  ) {
    super(message, options);
    this.name = "HttpError";
  }
}

export class FetchHttpClient {
  constructor(
    private readonly baseUrl: string = API_BASE_URL,
    private readonly token?: string
  ) {}

  get<T>(path: string, init?: RequestInit) {
    return this.request<T>("GET", path, undefined, init);
  }

  post<T>(path: string, body?: unknown, init?: RequestInit) {
    return this.request<T>("POST", path, body, init);
  }

  put<T>(path: string, body?: unknown, init?: RequestInit) {
    return this.request<T>("PUT", path, body, init);
  }

  patch<T>(path: string, body?: unknown, init?: RequestInit) {
    return this.request<T>("PATCH", path, body, init);
  }

  delete<T>(path: string, init?: RequestInit) {
    return this.request<T>("DELETE", path, undefined, init);
  }

  private async request<T>(
    method: Method,
    path: string,
    body?: unknown,
    init?: RequestInit
  ): Promise<T> {
    const headers = new Headers(init?.headers);
    if (body !== undefined) headers.set("Content-Type", "application/json");
    if (this.token) headers.set("Authorization", `Bearer ${this.token}`);

    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        cache: "no-store",
        ...init,
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      throw new HttpError("Can't reach the store right now. Try again in a moment.", 0, {
        cause: error,
      });
    }

    if (!res.ok) {
      throw new HttpError(await this.readError(res), res.status);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  private async readError(res: Response): Promise<string> {
    try {
      const data = await res.json();
      if (typeof data.detail === "string") return data.detail;
      // FastAPI validation errors arrive as a list of issues.
      if (Array.isArray(data.detail) && data.detail[0]?.msg) return data.detail[0].msg;
      if (typeof data.error === "string") return data.error;
    } catch {
      // Non-JSON error body; fall through to the status text.
    }
    return res.statusText || "Request failed";
  }
}

export const createClient = (token?: string) => new FetchHttpClient(API_BASE_URL, token);

/** Turn any thrown value into a message that is safe to show a shopper. */
export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof HttpError ? error.message : fallback;
