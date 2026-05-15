import type { SearchParams, SearchResponse } from "../types";

// In development, Vite proxies /api → localhost:3001
// In Docker/production, set VITE_API_URL=http://backend:3001

const BASE = import.meta.env.VITE_API_URL ?? "";

export async function fetchRankedRepos(
  params: SearchParams,
): Promise<SearchResponse> {
  const query = new URLSearchParams({
    language: params.language,
    createdAfter: params.createdAfter,
    ...(params.perPage !== undefined && { perPage: String(params.perPage) }),
    ...(params.sort && { sort: params.sort }),
  });

  const res = await fetch(`${BASE}/api/repos?${query}`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<SearchResponse>;
}
