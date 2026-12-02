import { useState, useEffect, useCallback } from "react";
import PuzzleBoard from "./components/PuzzleBoard.jsx";
import "./index.css";

function App() {
  const [board, setBoard] = useState([1, 8, 5, 7, 0, 3, 4, 6, 2]);
  const [moves, setMoves] = useState(0);

  // Move a tile into the empty cell
  const moveTile = useCallback((targetIndex) => {
    setBoard((currentBoard) => {
      const emptyIndex = currentBoard.indexOf(0);

      const emptyRow = Math.floor(emptyIndex / 3);
      const emptyCol = emptyIndex % 3;

      const targetRow = Math.floor(targetIndex / 3);
      const targetCol = targetIndex % 3;

      // Only allow tiles directly next to the empty cell
      const distance =
        Math.abs(emptyRow - targetRow) + Math.abs(emptyCol - targetCol);

      if (distance !== 1) {
        return currentBoard;
      }

      const newBoard = [...currentBoard];

      // Swap the clicked tile and empty cell.
      [newBoard[emptyIndex], newBoard[targetIndex]] = [
        newBoard[targetIndex],
        newBoard[emptyIndex],
      ];

      setMoves((previousMoves) => previousMoves + 1);

      return newBoard;
    });
  }, []);

  return (
    <div className="App">
      <div className="container">
        <div className="header">
          <h1>8 Puzzle</h1>
          <h2>playing</h2>
        </div>

        <PuzzleBoard board={board} onTileClick={moveTile} />

        <div className="game-stats">
          <div className="stat-card">
            <h2>Moves</h2>
            <h1>{moves}</h1>
          </div>

          <div className="stat-card">
            <h2>Time</h2>
            <h1>00:00</h1>
          </div>

          <div className="stat-card">
            <h2>Status</h2>
            <h1>Playing</h1>
          </div>
        </div>

        <div className="controls">
          <button>Shuffle</button>
          <button>Reset</button>
          <button>Undo</button>
        </div>
      </div>
    </div>
  );
}

export default App;
