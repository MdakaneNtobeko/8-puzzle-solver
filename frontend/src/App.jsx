import { useState, useEffect, useCallback } from "react";
import PuzzleBoard from "./components/PuzzleBoard.jsx";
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
          </div>
        </div>
        <div className="results-section">
          <h2>Algorithm Results</h2>

          <div className="algorithm-card">
            <h3>A* Search</h3>

            <div className="algorithm-metrics">
              <p>
                <span>Nodes Expanded</span>
                <strong>20,978</strong>
              </p>

              <p>
                <span>Solution Cost</span>
                <strong>20</strong>
              </p>
            </div>

            <button>View Playback</button>
          </div>
          <div className="algorithm-card">
            <h3>Breadth-First Search</h3>

            <div className="algorithm-metrics">
              <p>
                <span>Nodes Expanded</span>
                <strong>20,978</strong>
              </p>

              <p>
                <span>Solution Cost</span>
                <strong>20</strong>
              </p>
            </div>

            <button>View Playback</button>
          </div>
          <div className="algorithm-card">
            <h3>Greedy Best-First Search</h3>

            <div className="algorithm-metrics">
              <p>
                <span>Nodes Expanded</span>
                <strong>20,978</strong>
              </p>

              <p>
                <span>Solution Cost</span>
                <strong>20</strong>
              </p>
            </div>

            <button>View Playback</button>
          </div>
          <div className="algorithm-card">
            <h3>Uniform-Cost Search</h3>

            <div className="algorithm-metrics">
              <p>
                <span>Nodes Expanded</span>
                <strong>20,978</strong>
              </p>

              <p>
                <span>Solution Cost</span>
                <strong>20</strong>
              </p>
            </div>

            <button>View Playback</button>
          </div>
          <button id="compare">Compare all algorithms</button>
        </div>
      </div>
    </div>
  );
}

export default App;
