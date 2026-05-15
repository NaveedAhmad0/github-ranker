import axios from 'axios';
import type { GithubRepo, RankedRepo, SearchParams, SearchResponse } from '../types';

import { toRankedRepo } from './scoring';

const GITHUB_API = 'https://api.github.com';
const CACHE_TTL = 5 * 60 * 1000; //5 minutes
interface CacheEntry {
  data: SearchResponse;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

const createClient = (token?: string) =>
  axios.create({
    baseURL: GITHUB_API,
    headers: {
      Accept: 'application/vnd.github.v3+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {} ),
    },
    timeout: 10_000,
  });

function getCacheKey(params: SearchParams): string {
  return JSON.stringify({
    language: params.language.toLowerCase(),
    createdAfter: params.createdAfter,
    perPage: params.perPage ?? 30,
  });
}

// Custom error so the route handler and frontend can show a specific message
export class LanguageNotFoundError extends Error {
  constructor(language: string) {
    super(`No repositories found for language "${language}". Please check the spelling and try again.`);
    this.name = 'LanguageNotFoundError';
  }
}

export const searchRepos = async (
  params: SearchParams,
  token?: string
):Promise<SearchResponse> => {
  const key = getCacheKey(params);
  const cached = cache.get(key);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const client = createClient(token);
  const q = `language:${params.language} created:>=${params.createdAfter}`;
  const perPage = Math.min(params.perPage ?? 30, 100);

  const { data } = await client.get<{
    total_count: number;
    items: GithubRepo[];
  }>('/search/repositories', {

    params: { q, sort: 'stars', order: 'desc', per_page: perPage },
  });

  
  if (data.total_count === 0 || data.items.length === 0) {
    throw new LanguageNotFoundError(params.language);
  }

  const repos: RankedRepo[] = data.items
    .map(toRankedRepo)
    .sort((a, b) => b.score - a.score);

  const response: SearchResponse = {
    repos,
    totalCount: data.total_count,
    query:params,
    fetchedAt: new Date().toISOString(),
  };

  cache.set(key, { data: response, expiresAt: Date.now() + CACHE_TTL });
  return response;
};

export const clearCache = (): void => {
  cache.clear();
};