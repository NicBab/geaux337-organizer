import { apiUrl } from "@/config/auth";
export async function authorizedRequest<T>(
  token: string | null,
  path: string,
  body?: object,
  signal?: AbortSignal,
): Promise<T> {
  if (!token) throw new Error("Sign in to continue.");
  const response = await fetch(apiUrl + "/api/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(20000)])
      : AbortSignal.timeout(body ? 90000 : 20000),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(
      typeof result.error === "string"
        ? result.error
        : "Service temporarily unavailable.",
    );
  }
  return response.json() as Promise<T>;
}
