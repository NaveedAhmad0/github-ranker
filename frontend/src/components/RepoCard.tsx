import type { RankedRepo } from "../types";
import { ScoreBar } from "./ScoreBar";

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function timeAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "yestrday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}months ago`;
  return `${Math.floor(days / 365)}y ago`;
}

interface Props {
  repo:RankedRepo;
  rank: number;
}

export function RepoCard({ repo, rank }: Props) {
  return (
    <article className="repo-card" data-testid="repo-card">
      <div className="card-rank">#{rank}</div>

      <div className="card-main">
        <div className="card-header">
          <img
            className="owner-avatar"
            src={repo.avatarUrl}
            alt={`${repo.owner} avatar`}
            width={28}
            height={28}
            loading="lazy"
          />
          <div className="repo-name-group">

            <a
              className="repo-full-name"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {repo.fullName}
            </a>
            {repo.language && (
              <span className="repo-lang">{repo.language}</span>
            )}
          </div>
        </div>

        {repo.description && (
          <p className="repo-description">{repo.description}</p>
        )}

        {repo.topics.length > 0 && (

          <div className="repo-topics">
            {repo.topics.slice(0, 5).map((t) => (
              <span key={t} className="topic-pill">
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="repo-stats">
          
          <span title="Stars">★ {fmt(repo.stars)}</span>
          <span title="Forks">⑂{fmt(repo.forks)}</span>
          <span title="Open issues">⚑ {repo.openIssues}</span>

          <span className="stat-updated">
            Updated {timeAgo(repo.updatedAt)}
          </span>
        </div>
      </div>

      <div className="card-score">
        <ScoreBar score={repo.score} breakdown={repo.scoreBreakdown} />
      </div>
    </article>
  );
}
