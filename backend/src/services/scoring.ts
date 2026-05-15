import type { GithubRepo, RankedRepo, ScoreBreakdown } from "../types";

/**
 * Popularity Score Formula :
 *
 * score = starsComponent + forksComponent + recencyComponent
 *
 * Stars -> 50% weight - primary community approval signal
 * Forks -> 30% weight - signals active usage, people building on top of it
 * Recency -> 20% weight - penalises abandoned projects
 *
 * Stars & forks use log10 scaling (diminishing returns).
 * Recency uses exponential decay with a 365-day half-life.
 */

const WEIGHTS = { stars: 0.5, forks: 0.3, recency: 0.2 } as const;

/**
 * Maps a count to 0–100 using log10.
 * 0 stars -> 0,  10 -> ~20,  100 -> ~40,  1M -> 100 (cap)
 */
function logNormalise(count: number, maxLog = 6): number {
  if (count <= 0) return 0;

  return Math.min((Math.log10(count + 1) / maxLog) * 100, 100);
}

/**
 * Exponential decay: score = 100 × 0.5^(days / halfLife)
 * Updated today -> 100. Updated 1 year ago -> 50. 2 years -> 25.
 */
function recencyScore(updatedAt: string, halfLifeDays = 365): number {
  const daysSince = (Date.now() - new Date(updatedAt).getTime()) / 86_400_000;
  return 100 * Math.pow(0.5, daysSince / halfLifeDays);
}

export function computeScore(repo: GithubRepo): {
  score: number;
  breakdown: ScoreBreakdown;
} {
  const starsComponent = logNormalise(repo.stargazers_count) * WEIGHTS.stars;
  const forksComponent = logNormalise(repo.forks_count) * WEIGHTS.forks;
  const recencyComponent = recencyScore(repo.updated_at) * WEIGHTS.recency;

  return {
    score: Math.round(starsComponent + forksComponent + recencyComponent),
    breakdown: {
      starsComponent: Math.round(starsComponent * 10) / 10,
      forksComponent: Math.round(forksComponent * 10) / 10,
      recencyComponent: Math.round(recencyComponent * 10) / 10,
    },
  };
}

export function toRankedRepo(repo: GithubRepo): RankedRepo {
  const { score, breakdown } = computeScore(repo);

  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    url: repo.html_url,
    description: repo.description ?? null,
    owner: repo.owner.login,
    avatarUrl: repo.owner.avatar_url,
    language: repo.language,
    topics: repo.topics ?? [],
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues: repo.open_issues_count,
    updatedAt: repo.updated_at,
    createdAt: repo.created_at,
    score,
    scoreBreakdown: breakdown,
  };
}
