import { computeScore, toRankedRepo } from '../services/scoring';
import type { GithubRepo } from '../types';

const base: GithubRepo = {

  id: 1,
  name: 'test-repo',
  full_name: 'user/test-repo',
  html_url: 'https://github.com/user/test-repo',
  description: 'A test repo',
  stargazers_count: 1000,
  forks_count: 200,
  updated_at: new Date().toISOString(),
  created_at: '2023-01-01T00:00:00Z',
  language: 'TypeScript',
  topics: ['testing'],
  open_issues_count: 5,
  owner: { login: 'user', avatar_url:'https://example.com/avatar.png' },
};

describe('computeScore', () => {
  
  it('returns a score between 0 and 100', () => {
    const { score } = computeScore(base);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('higher stars = higher score', () => {
    const high = { ...base, stargazers_count: 100_000, forks_count: 0 };
    const low  = { ...base, stargazers_count: 10,      forks_count: 0 };
    expect(computeScore(high).score).toBeGreaterThan(computeScore(low).score);
  });


  it('recently updated scores higher than stale', () => {
    const recent = { ...base, updated_at: new Date().toISOString() };
    const stale  = {
      ...base,
      updated_at: new Date(Date.now() - 3 * 365 * 86_400_000).toISOString(),
    };
    expect(computeScore(recent).score).toBeGreaterThan(computeScore(stale).score);
  });
  it('breakdown components sum near the total score (±2 for rounding)', () => {
    const { score, breakdown } = computeScore(base);
    const sum = breakdown.starsComponent + breakdown.forksComponent + breakdown.recencyComponent;
    expect(Math.abs(score - sum)).toBeLessThanOrEqual(2);
  });

  it('dead repo (0 stars, 0 forks, very old) scores near 0', () => {
    const dead = { ...base, stargazers_count: 0, forks_count: 0, updated_at: '2010-01-01T00:00:00Z' };
    expect(computeScore(dead).score).toBeLessThan(5);
  });
});

describe('toRankedRepo', () => {
  it('maps snake_case GitHub fields to camelCase', () => {
    const ranked = toRankedRepo(base);
    expect(ranked.fullName).toBe(base.full_name);
    expect(ranked.stars).toBe(base.stargazers_count);
    expect(ranked.owner).toBe(base.owner.login);
    expect(ranked.avatarUrl).toBe(base.owner.avatar_url);
  });

  it('handles null description, language, and missing topics gracefully', () => {
    const repo = { ...base, description: null, language: null, topics: undefined as unknown as string[] } as GithubRepo;
    const ranked = toRankedRepo(repo);
    expect(ranked.description).toBeNull();
    expect(ranked.language).toBeNull();
    expect(ranked.topics).toEqual([]);
  });
});