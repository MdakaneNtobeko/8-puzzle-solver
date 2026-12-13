import "./ComparisonDashboard.css";

const ALGORITHMS = [
  { key: "astar", name: "A* Search", shortName: "A*" },
  { key: "bfs", name: "Breadth-First Search", shortName: "BFS" },
  { key: "gbfs", name: "Greedy Best-First Search", shortName: "GBFS" },
  { key: "ucs", name: "Uniform-Cost Search", shortName: "UCS" },
];

const METRICS = [
  {
    key: "runtime_ms",
    label: "Runtime",
    unit: "ms",
    description: "Time taken to find a solution.",
  },
  {
    key: "nodes_expanded",
    label: "Nodes expanded",
    unit: "",
    description: "Number of states explored during the search.",
  },
  {
    key: "nodes_generated",
    label: "Nodes generated",
    unit: "",
    description: "Number of successor states generated.",
  },
  {
    key: "max_frontier_size",
    label: "Maximum frontier",
    unit: "",
    description: "Largest number of states waiting to be explored.",
  },
  {
    key: "solution_length",
    label: "Solution length",
    unit: " moves",
    description: "Number of moves needed to reach the goal.",
  },
];

const formatNumber = (value) =>
  Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });

function getBestAlgorithms(availableResults, metricKey) {
  const values = availableResults
    .map(({ key, result }) => ({
      key,
      value: result[metricKey],
    }))
    .filter(({ value }) => Number.isFinite(value));

  if (values.length === 0) return [];

  const bestValue = Math.min(...values.map(({ value }) => value));

  return values
    .filter(({ value }) => value === bestValue)
    .map(({ key }) => key);
}

function MetricCard({ metric, availableResults }) {
  const best = getBestAlgorithms(availableResults, metric.key);

  return (
    <div className="comparison-metric-card">
      <div className="comparison-metric-heading">
        <h3>{metric.label}</h3>
        <span className="metric-unit">{metric.unit || "count"}</span>
      </div>

      <p className="metric-description">{metric.description}</p>

      {best.length > 0 ? (
        <div className="metric-winner">
          <span className="winner-label">
            {best.length > 1 ? "Best result (tie)" : "Best result"}
          </span>

          <strong>
            {best
              .map((key) => {
                const algorithm = ALGORITHMS.find((item) => item.key === key);
                return algorithm?.shortName;
              })
              .join(" / ")}
          </strong>
        </div>
      ) : (
        <p className="metric-unavailable">No results available</p>
      )}
    </div>
  );
}

function MetricChart({ metric, availableResults }) {
  const values = availableResults
    .map(({ key, result }) => ({
      key,
      value: result[metric.key],
    }))
    .filter(({ value }) => Number.isFinite(value));

  const maximum = Math.max(...values.map(({ value }) => value), 1);
  const best = getBestAlgorithms(availableResults, metric.key);

  return (
    <div className="comparison-chart">
      <div className="comparison-chart-heading">
        <h3>{metric.label}</h3>
        <span>{metric.description}</span>
      </div>

      {values.length === 0 ? (
        <p className="metric-unavailable">No results available</p>
      ) : (
        <div className="comparison-bars">
          {values.map(({ key, value }) => {
            const algorithm = ALGORITHMS.find((item) => item.key === key);

            const width = Math.max((value / maximum) * 100, 1);

            return (
              <div className="comparison-bar-row" key={key}>
                <span className="comparison-bar-label">
                  {algorithm?.shortName}
                </span>

                <div className="comparison-bar-track">
                  <div
                    className={`comparison-bar ${
                      best.includes(key) ? "is-best" : ""
                    }`}
                    style={{ width: `${width}%` }}
                  />
                </div>

                <span className="comparison-bar-value">
                  {formatNumber(value)}
                  {metric.unit}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ComparisonDashboard({ results, onClose, onViewPlayback }) {
  const availableResults = ALGORITHMS.filter(({ key }) => results?.[key]).map(
    ({ key }) => ({
      key,
      result: results[key],
    }),
  );

  return (
    <div
      className="comparison-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="comparison-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="comparison-title"
      >
        <header className="comparison-header">
          <div>
            <p className="comparison-eyebrow">SEARCH PERFORMANCE</p>
            <h2 id="comparison-title">Algorithm Comparison</h2>
            <p>
              Compare how each search algorithm performed on the current puzzle.
            </p>
          </div>

          <button
            className="comparison-close"
            onClick={onClose}
            aria-label="Close comparison dashboard"
          >
            ×
          </button>
        </header>

        {availableResults.length === 0 ? (
          <p className="comparison-empty">
            No successful algorithm results are available for comparison.
          </p>
        ) : (
          <>
            <section className="comparison-section">
              <div className="comparison-section-heading">
                <h3>Performance highlights</h3>
                <p>Lowest value wins for each metric.</p>
              </div>

              <div className="comparison-metric-grid">
                {METRICS.map((metric) => (
                  <MetricCard
                    key={metric.key}
                    metric={metric}
                    availableResults={availableResults}
                  />
                ))}
              </div>
            </section>

            <section className="comparison-section">
              <div className="comparison-section-heading">
                <h3>Performance breakdown</h3>
                <p>
                  Bar lengths represent the measured values. Shorter bars
                  indicate lower resource use or fewer moves.
                </p>
              </div>

              <div className="comparison-chart-grid">
                {METRICS.slice(0, 4).map((metric) => (
                  <MetricChart
                    key={metric.key}
                    metric={metric}
                    availableResults={availableResults}
                  />
                ))}
              </div>
            </section>

            <section className="comparison-section">
              <div className="comparison-section-heading">
                <h3>Detailed comparison</h3>
                <p>Results for each algorithm.</p>
              </div>

              <div className="comparison-table-wrapper">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Algorithm</th>
                      <th>Runtime (ms)</th>
                      <th>Expanded</th>
                      <th>Generated</th>
                      <th>Max frontier</th>
                      <th>Moves</th>
                      <th>Cost</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {ALGORITHMS.map((algorithm) => {
                      const result = results?.[algorithm.key];

                      return (
                        <tr key={algorithm.key}>
                          <td className="algorithm-name">{algorithm.name}</td>

                          {result ? (
                            <>
                              <td>{formatNumber(result.runtime_ms)}</td>
                              <td>{formatNumber(result.nodes_expanded)}</td>
                              <td>{formatNumber(result.nodes_generated)}</td>
                              <td>{formatNumber(result.max_frontier_size)}</td>
                              <td>{formatNumber(result.solution_length)}</td>
                              <td>{formatNumber(result.cost)}</td>
                              <td>
                                <button
                                  className="comparison-playback-button"
                                  onClick={() =>
                                    onViewPlayback(result, algorithm.name)
                                  }
                                >
                                  Playback
                                </button>
                              </td>
                            </>
                          ) : (
                            <td colSpan="7" className="no-solution">
                              No solution found
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="comparison-note">
                <strong>Note on solution cost:</strong> UCS uses a weighted
                movement cost (UP = 5, other moves = 1), while the other
                algorithms use unit movement costs. Therefore, solution costs
                are algorithm-specific and should not be compared directly.
                Solution length is the more useful common comparison.
              </p>
            </section>

            <section className="comparison-section">
              <div className="comparison-section-heading">
                <h3>Algorithm characteristics</h3>
              </div>

              <div className="algorithm-characteristics">
                <div>
                  <strong>BFS</strong>
                  <span>Complete and optimal for equal-cost moves.</span>
                </div>

                <div>
                  <strong>UCS</strong>
                  <span>
                    Complete and optimal for non-negative movement costs.
                  </span>
                </div>

                <div>
                  <strong>GBFS</strong>
                  <span>
                    Uses the heuristic to guide exploration; not guaranteed
                    optimal.
                  </span>
                </div>

                <div>
                  <strong>A*</strong>
                  <span>
                    Optimal with an admissible heuristic and the applicable cost
                    model.
                  </span>
                </div>
              </div>
            </section>
          </>
        )}

        <footer className="comparison-footer">
          <span>
            {availableResults.length} of {ALGORITHMS.length} algorithms returned
            a solution.
          </span>

          <button className="comparison-done-button" onClick={onClose}>
            Done
          </button>
        </footer>
      </section>
    </div>
  );
}

export default ComparisonDashboard;
