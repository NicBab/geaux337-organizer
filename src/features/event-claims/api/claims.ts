import { apiUrl } from "@/config/auth";

export async function claimRequest<T>(
  token: string | null,
  path = "",
  body?: object,
): Promise<T> {
  if (!token) throw new Error("Sign in to continue.");
  const response = await fetch(
    apiUrl.replace(/\/+$/, "") + "/api/v1/event-claims" + path,
    {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Authorization: "Bearer " + token,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!response.ok) {
    const result: { error?: string } = await response.json().catch(() => ({}));
    throw new Error(
      result.error ?? "Event claims are temporarily unavailable.",
    );
  }
  return response.json() as Promise<T>;
}
