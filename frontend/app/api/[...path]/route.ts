import type { NextRequest } from "next/server";

/**
 * Public /api/* proxy to the backend service. Pages call the backend directly
 * on the server; this route exists for browser-facing endpoints such as the
 * Google OAuth redirect and Stripe webhooks.
 */
type RouteContext = { params: Promise<{ path: string[] }> };

const HOP_BY_HOP = ["connection", "content-length", "host", "transfer-encoding", "keep-alive", "upgrade"];

async function proxy(request: NextRequest, context: RouteContext) {
  const backendUrl = process.env.INTELLICART_BACKEND_URL;
  if (!backendUrl) {
    return Response.json({ error: "Backend service is not configured" }, { status: 502 });
  }

  const { path } = await context.params;
  const base = backendUrl.endsWith("/") ? backendUrl : `${backendUrl}/`;
  const target = new URL(`${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, base);

  const headers = new Headers(request.headers);
  for (const header of HOP_BY_HOP) headers.delete(header);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      // Forward the raw bytes: Stripe verifies webhook signatures against them.
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });
  } catch {
    return Response.json({ error: "Backend is unreachable" }, { status: 502 });
  }

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");
  responseHeaders.delete("set-cookie");
  for (const cookie of upstream.headers.getSetCookie()) responseHeaders.append("set-cookie", cookie);

  const body = [204, 205, 304].includes(upstream.status) ? null : upstream.body;
  return new Response(body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE, proxy as HEAD, proxy as OPTIONS };
