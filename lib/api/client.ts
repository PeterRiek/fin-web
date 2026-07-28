import createClient from "openapi-fetch";
import type { paths } from "./schema";
import { getToken, clearAuth } from "@/lib/auth/token";
import { ApiError } from "./errors";

// Always same-origin — the actual backend host lives server-side in the
// app/api/[[...path]] route handler (API_PROXY_TARGET), so this works
// whether the app is opened as localhost, 127.0.0.1, or a LAN IP from
// another device.
export const API_URL = "/api";

export const rawApi = createClient<paths>({ baseUrl: API_URL });

rawApi.use({
  onRequest({ request, schemaPath }) {
    // /auth/register and /auth/login run before a token exists.
    if (schemaPath.startsWith("/auth")) return request;
    const token = getToken();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
  onResponse({ response, schemaPath }) {
    if (response.status === 401 && !schemaPath.startsWith("/auth")) {
      clearAuth();
    }
    return response;
  },
});

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

/** Throws ApiError on any non-2xx response, otherwise returns the parsed body. */
export function unwrap<T>({ data, error, response }: FetchResult<T>): T {
  if (error !== undefined) {
    const detail = (error as { detail?: unknown })?.detail ?? error;
    throw new ApiError(response.status, detail);
  }
  return data as T;
}
