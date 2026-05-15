import { useRepoSearch } from "./hooks/useRepoSearch";
import { SearchForm } from "./components/SearchForm";
import { RepoCard } from "./components/RepoCard";
import type { SearchParams } from "./types";

export default function App() {
  const { data, loading, error, search } = useRepoSearch();

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-mark">⬡</span>
            <span className="logo-text">GitRank</span>
          </div>
          <p className="header-tagline">
            Discover the most popular GitHub repositories by language and era
          </p>
        </div>
      </header>

      <main className="app-main">
        <SearchForm
          onSearch={(p: SearchParams) => search(p)}
          loading={loading}
        />

        {error && (
          <div className="error-banner" role="alert">
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading && (
          <div className="loading-state" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <span>Fetching repositories…</span>
          </div>
        )}

        {data && !loading && (
          <section aria-label="Search results">
            <div className="results-meta">
              <span>
                Showing <strong>{data.repos.length}</strong> of{" "}
                <strong>{data.totalCount.toLocaleString()}</strong> repositories
              </span>
              <span className="fetched-at">
                Fetched {new Date(data.fetchedAt).toLocaleTimeString()}
              </span>
            </div>

            <div className="score-legend-global">
              <span className="legend-item legend-stars">■ Stars (50%)</span>
              <span className="legend-item legend-forks">■ Forks (30%)</span>
              <span className="legend-item legend-recency">
                ■ Recency (20%)
              </span>
            </div>

            <ol className="repo-list" aria-label="Ranked repositories">
              {data.repos.map((repo, i) => (
                <li key={repo.id}>
                  <RepoCard repo={repo} rank={i + 1} />
                </li>
              ))}
            </ol>
          </section>
        )}

        {!data && !loading && !error && (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">
              ⬡
            </span>
            <p>
              Configure your filters above and search to discover top
              repositories.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
