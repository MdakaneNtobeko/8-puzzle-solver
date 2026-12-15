import { useState, useEffect, useCallback } from "react";
import PuzzleBoard from "./components/PuzzleBoard.jsx";
import PlaybackModal from "./components/PlaybackModal.jsx";
import ComparisonDashboard from "./components/ComparisonDashboard.jsx";
import "./index.css";
import { GOAL_STATE, isSolved, formatTime } from "./utils/gameUtils.js";
import { generateBoard } from "./utils/puzzleUtils.js";

function App() {
  const [initialBoard, setInitialBoard] = useState([1, 8, 5, 7, 0, 3, 4, 6, 2]);
  const [board, setBoard] = useState(initialBoard);
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState("ready");
  const [history, setHistory] = useState([]);

  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedPlayback, setSelectedPlayback] = useState(null);
  const [showComparison, setShowComparison] = useState(false);

  const algorithms = [
    { key: "astar", name: "A* Search" },
    { key: "bfs", name: "Breadth-First Search" },
    { key: "gbfs", name: "Greedy Best-First Search" },
    { key: "ucs", name: "Uniform-Cost Search" },
  ];

  const API_URL = import.meta.env.VITE_API_URL;

  // Move a tile into the empty cell
  const moveTile = useCallback(
    (targetIndex) => {
      // Block all movements if the game is won.
      if (status === "won") {
        return;
      }

      if (targetIndex < 0 || targetIndex >= board.length) {
        return;
      }
      const emptyIndex = board.indexOf(0);

      const emptyRow = Math.floor(emptyIndex / 3);
      const emptyCol = emptyIndex % 3;

      const targetRow = Math.floor(targetIndex / 3);
      const targetCol = targetIndex % 3;

      // Only allow tiles directly next to the empty cell
      const distance =
        Math.abs(emptyRow - targetRow) + Math.abs(emptyCol - targetCol);

      if (distance !== 1) {
        return board;
      }

      setHistory((previousHistory) => [...previousHistory, board]);
      const newBoard = [...board];

      // Swap the clicked tile and empty cell.
      [newBoard[emptyIndex], newBoard[targetIndex]] = [
        newBoard[targetIndex],
        newBoard[emptyIndex],
      ];

      setBoard(newBoard);
      setMoves((previousMoves) => previousMoves + 1);

      const now = Date.now();
      const start = status === "ready" ? now : startTime;

      if (status === "ready") {
        setStatus("playing");
        setStartTime(now);
      }

      if (isSolved(newBoard)) {
        setStatus("won");
        setElapsedTime(now - start);
      }
    },
    [board, status],
  );

  const undoMove = () => {
    if (history.length === 0) return;

    const previousBoard = history[history.length - 1];

    setBoard(previousBoard);
    setHistory((previousHistory) => previousHistory.slice(0, -1));
    setMoves((previousMoves) => previousMoves - 1);

    setStatus("playing");
  };

  const resetGame = () => {
    setBoard(initialBoard);
    setHistory([]);
    setMoves(0);
    setElapsedTime(0);
    setStartTime(null);
    setStatus("ready");
  };

  const shuffleBoard = () => {
    // TODO: change the second argument with difficulty.
    const newBoard = generateBoard(GOAL_STATE, 20);

    setInitialBoard(newBoard);
    setBoard(newBoard);

    setHistory([]);
    setMoves(0);
    setElapsedTime(0);
    setStartTime(null);
    setStatus("ready");

    setResults(null);
    setError("");
  };

  const solvePuzzle = async () => {
    setLoading(true);
    setError("");
    setResults(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          initial_state: board,
          goal_state: GOAL_STATE,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Something went wrong.");
      }

      setResults(data);
    } catch (error) {
      setError(error.message || "Could not connect to the API.");
    } finally {
      setLoading(false);
    }
  };

  // Handle keyboard controls.
  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;

      // Don't interfere with other interactive elements.
      if (
        target instanceof HTMLElement &&
        target.closest(
          "input, textarea, select, button, [contenteditable='true']",
        )
      ) {
        return;
      }

      const emptyIndex = board.indexOf(0);

      const keyMoves = {
        ArrowUp: -3,
        ArrowDown: 3,
        ArrowLeft: -1,
        ArrowRight: 1,
      };

      const offset = keyMoves[event.key];

      if (offset === undefined) return;

      event.preventDefault();
      moveTile(emptyIndex + offset);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [board, moveTile]);

  // Update the displayed time
  useEffect(() => {
    if (status !== "playing" || startTime === null) return;

    const interval = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 1000);

    return () => clearInterval(interval);
  }, [status, startTime]);

  return (
    <div className="App">
      <div className="container">
        <div className="puzzle-section">
          <div className="header">
            <h1>8 Puzzle</h1>
            <h2>{status}</h2>
          </div>

          <PuzzleBoard board={board} onTileClick={moveTile} />

          <div className="game-stats">
            <div className="stat-card">
              <h2>Moves</h2>
              <h1>{moves}</h1>
            </div>

            <div className="stat-card">
              <h2>Time</h2>
              <h1>{formatTime(elapsedTime)}</h1>
            </div>

            <div className="stat-card">
              <h2>Status</h2>
              <h1>
                {status === "won"
                  ? "Won!"
                  : status === "playing"
                    ? "Playing"
                    : "Ready"}
              </h1>
            </div>
          </div>

          <div className="controls">
            <button onClick={shuffleBoard}>Shuffle</button>
            <button onClick={resetGame}>Reset</button>
            <button onClick={undoMove}>Undo</button>
            <button onClick={solvePuzzle} disabled={loading}>
              {loading ? "Solving..." : "Solve"}
            </button>
          </div>
        </div>
        <div className="results-section">
          <h2>Algorithm Results</h2>

          {loading && <p>Running algorithms...</p>}

          {error && <p className="error-message">{error}</p>}

          {!results && !loading && !error && (
            <p>Solve the puzzle to see algorithm results.</p>
          )}

          {results &&
            algorithms.map((algorithm) => {
              const result = results[algorithm.key];

              return (
                <div className="algorithm-card" key={algorithm.key}>
                  <h3>{algorithm.name}</h3>

                  {result ? (
                    <>
                      <div className="algorithm-metrics">
                        <p>
                          <span>Nodes Expanded</span>
                          <strong>
                            {result.nodes_expanded.toLocaleString()}
                          </strong>
                        </p>

                        <p>
                          <span>Solution Length</span>
                          <strong>{result.solution_length}</strong>
                        </p>

                        <p>
                          <span>Solution Cost</span>
                          <strong>{result.cost}</strong>
                        </p>

                        <p>
                          <span>Runtime</span>
                          <strong>{result.runtime_ms.toFixed(2)} ms</strong>
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          setSelectedPlayback({
                            result,
                            algorithmName: algorithm.name,
                          })
                        }
                      >
                        View Playback
                      </button>
                    </>
                  ) : (
                    <p>No solution found.</p>
                  )}
                </div>
              );
            })}

          <button
            id="compare"
            onClick={() => setShowComparison(true)}
            disabled={!results || loading}
          >
            Compare all algorithms
          </button>
        </div>
      </div>
      {selectedPlayback && (
        <PlaybackModal
          result={selectedPlayback.result}
          algorithmName={selectedPlayback.algorithmName}
          onClose={() => setSelectedPlayback(null)}
        />
      )}

      {showComparison && (
        <ComparisonDashboard
          results={results}
          onClose={() => setShowComparison(false)}
          onViewPlayback={(result, algorithmName) => {
            setShowComparison(false);
            setSelectedPlayback({
              result,
              algorithmName,
            });
          }}
        />
      )}
    </div>
  );
}

export default App;
