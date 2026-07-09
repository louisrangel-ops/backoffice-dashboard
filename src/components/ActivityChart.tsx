import type { Transaction } from "../api/client";
import { isIncoming } from "./TransactionsTable";

const WIDTH = 560;
const HEIGHT = 120;
const MAX_BARS = 20;

/** Dependency-free SVG bar chart of the most recent transaction amounts. */
export default function ActivityChart({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const recent = transactions.slice(0, MAX_BARS).reverse();
  if (recent.length === 0) return null;

  const max = Math.max(...recent.map((tx) => Number(tx.amount)), 1);
  const barWidth = WIDTH / MAX_BARS;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="activity-chart"
      role="img"
      aria-label="Recent transaction amounts"
    >
      {recent.map((tx, index) => {
        const height = Math.max((Number(tx.amount) / max) * (HEIGHT - 10), 2);
        return (
          <rect
            key={tx.id}
            x={index * barWidth + 2}
            y={HEIGHT - height}
            width={barWidth - 4}
            height={height}
            rx={2}
            className={isIncoming(tx.type) ? "bar in" : "bar out"}
          >
            <title>{`${tx.type}: ${tx.amount}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}
