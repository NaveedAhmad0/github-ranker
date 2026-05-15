export interface ScoreBreakdown {
  starsComponent: number;
  forksComponent: number;
  recencyComponent: number;
}
export interface RankedRepo {
  id: number;
  name: string;
  fullName: string;
  url: string;
  description: string | null;
  owner: string;
  avatarUrl: string;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  openIssues: number;
  updatedAt: string;
  createdAt: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
}
export interface SearchResponse {
  repos: RankedRepo[];
  totalCount: number;
  fetchedAt: string;
}
export interface SearchParams {
  language: string;
  createdAfter: string;
  perPage?: number;
  sort?: 'score' | 'stars' | 'forks' | 'updated';
}