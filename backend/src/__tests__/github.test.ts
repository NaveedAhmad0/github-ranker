import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import axios from "axios";
import { searchRepos, clearCache } from "../services/github";
import type { GithubRepo } from "../types";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const fakeRepo: GithubRepo = {
  id: 1,
  name: "react",
  full_name: "facebook/react",
  html_url: "https://github.com/facebook/react",
  description: "UI library",
  stargazers_count: 200000,
  forks_count: 40000,
  updated_at: new Date().toISOString(),
  created_at: "2013-05-24T00:00:00Z",
  language: "JavaScript",
  topics: ["ui"],
  open_issues_count: 500,
  owner: { login: "facebook", avatar_url: "https://example.com/a.png" },
};

const mockGet = jest
  .fn<() => Promise<{ data: { total_count: number; items: GithubRepo[] } }>>()
  .mockResolvedValue({
    data: { total_count: 1, items: [fakeRepo] },
  });

beforeEach(() => {
  clearCache();
  jest.clearAllMocks();
  mockedAxios.create = jest
    .fn<typeof axios.create>()
    .mockReturnValue({ get: mockGet } as any);
});

const params = { language: "javascript", createdAfter: "2020-01-01" };

describe("searchRepos", () => {
  it("calls the GitHub API and returns ranked repos", async () => {
    const result = await searchRepos(params);
    expect(mockGet).toHaveBeenCalledTimes(1);
    expect(result.repos).toHaveLength(1);
    expect(result.repos[0].fullName).toBe("facebook/react");
    expect(typeof result.repos[0].score).toBe("number");
  });

  it("returns cached result on second identical call", async () => {
    await searchRepos(params);
    await searchRepos(params);
    expect(mockGet).toHaveBeenCalledTimes(1);
    
  });

  it("re-fetches after cache is cleared", async () => {

    await searchRepos(params);
    clearCache();
    await searchRepos(params);
    expect(mockGet).toHaveBeenCalledTimes(2);
  });
  it("treats same params with different casing as the same cache key", async () => {
    await searchRepos({ ...params, language: "JavaScript" });
    await searchRepos({ ...params, language: "javascript" });
    expect(mockGet).toHaveBeenCalledTimes(1);
  });

  it("repos are sorted by score descending", async () => {

    const result = await searchRepos(params);
    const scores = result.repos.map((r) => r.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });
});

describe("searchRepos error handling", () => {

  it("handles API errors gracefully", async () => {
    mockGet.mockRejectedValueOnce(new Error("API Error"));
    await expect(searchRepos(params)).rejects.toThrow("API Error");
  });

});
