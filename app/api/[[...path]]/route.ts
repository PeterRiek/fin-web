import type { NextRequest } from "next/server";

// Read at request time (not module load) so a single Docker image can be
// promoted across environments without a rebuild — unlike a next.config.ts
// rewrite, whose destination is frozen into routes-manifest.json at build
// time and ignores env vars set later via `docker run` / compose.
function getApiProxyTarget() {
  return process.env.API_PROXY_TARGET ?? "http://localhost:8000";
}

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path } = await params;
  const target = new URL(
    (path ?? []).map(encodeURIComponent).join("/"),
    `${getApiProxyTarget()}/`,
  );
  target.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  const response = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    ...(hasBody ? { duplex: "half" } : {}),
  } as RequestInit);

  return response;
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
  proxy as OPTIONS,
  proxy as HEAD,
};
