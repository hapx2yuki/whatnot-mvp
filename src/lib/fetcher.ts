import type { ApiErrorResponse } from "@/lib/types";

export async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json()) as T | ApiErrorResponse;
  if (!response.ok) {
    const error = payload as ApiErrorResponse;
    throw new Error(error.error.message);
  }

  return payload as T;
}
