import { NextRequest } from "next/server";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxy(request: NextRequest, context: RouteContext) {
  const backendUrl = process.env.INTELLICART_BACKEND_URL;
  if (!backendUrl) {
    throw new Error("INTELLICART_BACKEND_URL service binding is not configured");
  }

  const { path } = await context.params;
  const targetUrl = new URL(
    `${path.join("/")}${request.nextUrl.search}`,
    backendUrl.endsWith("/") ? backendUrl : `${backendUrl}/`
  );
  const requestHeaders = new Headers(request.headers);
  for (const header of ["connection", "content-length", "host", "transfer-encoding"]) {
    requestHeaders.delete(header);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstream = await fetch(targetUrl, {
    method: request.method,
    headers: requestHeaders,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");
  responseHeaders.delete("set-cookie");
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append("set-cookie", cookie);
  }

  const body = [204, 205, 304].includes(upstream.status) ? null : upstream.body;
  return new Response(body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
