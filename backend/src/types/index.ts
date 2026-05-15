// Raw shape from Github API (Only the fields we care about)
export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  created_at: string;
  language: string | null;
  topics: string[];
  open_issues_count: number;
  owner: {
    login: string;
    avatar_url: string;
  };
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

export interface ScoreBreakdown {
  starsComponent: number;
  forksComponent: number;
  recencyComponent: number;
}

export interface SearchParams {
  language: string;
  createdAfter?: string; // ISO date string
  sort?: "score" | "stars" | "forks" | "updated";
  perPage?: number;
}

export interface SearchResponse {
  repos: RankedRepo[];
  totalCount: number;
  query: SearchParams;
  fetchedAt: string;
}
