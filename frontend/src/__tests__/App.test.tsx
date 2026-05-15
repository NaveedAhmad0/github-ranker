import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "../App";
import * as api from "../utils/api";
import type { SearchResponse } from "../types";

vi.mock("../utils/api");

const mockData: SearchResponse = {
  repos: [
    {
      id: 1,
      name: "react",
      fullName: "facebook/react",
      url: "https://github.com/facebook/react",
      description: "A declarative UI library",
      owner: "facebook",
      avatarUrl: "https://example.com/avatar.png",
      language: "JavaScript",
      topics: ["ui"],
      stars: 220000,
      forks: 45000,
      openIssues: 800,
      updatedAt: new Date().toISOString(),
      createdAt: "2013-05-24T00:00:00Z",
      score: 87,
      scoreBreakdown: {
        starsComponent: 50,
        forksComponent: 25,
        recencyComponent: 12,
      },
    },
  ],
  totalCount: 1,
  fetchedAt: new Date().toISOString(),
};

describe("App", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders header and search form", () => {
    render(<App />);
    expect(screen.getByText("GitRank")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /search repositories/i }),
    ).toBeInTheDocument();
  });

  it("shows empty state initially", () => {
    render(<App />);
    expect(screen.getByText(/configure your filters/i)).toBeInTheDocument();
  });
  it("shows loading state while fetching", async () => {
    vi.mocked(api.fetchRankedRepos).mockImplementation(
      () => new Promise(() => {}), // intentionally never resolves
    );
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: /search repositories/i }),
    );
    await waitFor(() =>
      expect(screen.getByText(/fetching repositories/i)).toBeInTheDocument(),
    );
  });

  it("renders results after successful search", async () => {
    vi.mocked(api.fetchRankedRepos).mockResolvedValue(mockData);
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: /search repositories/i }),
    );
    await waitFor(() =>
      expect(screen.getByText("facebook/react")).toBeInTheDocument(),
    );
    expect(screen.getAllByTestId("repo-card")).toHaveLength(1);
  });

  it("shows error banner on API failure", async () => {
    vi.mocked(api.fetchRankedRepos).mockRejectedValue(
      new Error("Rate limit exceeded"),
    );
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: /search repositories/i }),
    );
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Rate limit exceeded",
      ),
    );
  });
});
