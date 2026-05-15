import type { ScoreBreakdown } from "../types";
interface Props {
  score: number;
  breakdown: ScoreBreakdown;
}

export function ScoreBar({ score, breakdown }: Props) {
  const total = Math.max(
    breakdown.starsComponent +
      breakdown.forksComponent +
      breakdown.recencyComponent,
    1,
  );

  const sp = ( breakdown.starsComponent / total) * 100;
  const fp = ( breakdown.forksComponent / total) * 100;
  const rp = ( breakdown.recencyComponent / total) * 100;

  return (
    <div className="score-bar">
      <span className="score-number">{score}</span>

      <div
        className="bar-track"
        role="img"
        aria-label={`Score ${score}: stars ${breakdown.starsComponent}, forks ${breakdown.forksComponent}, recency ${breakdown.recencyComponent}`}
      >
        <div className="bar-segment bar-stars" style={{ width: `${sp}%` }} />
        <div className="bar-segment bar-forks" style={{ width: `${fp}%` }} />
        <div className="bar-segment bar-recency" style={{ width: `${rp}%` }} />
      </div>

      <div className="bar-legend">
        <span className="legend-item legend-stars">
          ★ {breakdown.starsComponent.toFixed(1)}
        </span>

        <span className="legend-item legend-forks">
          ⑂ {breakdown.forksComponent.toFixed(1)}
        </span>

        <span className="legend-item legend-recency">
          ⟳ {breakdown.recencyComponent.toFixed(1)}
        </span>
      </div>
    </div>
  );
}
