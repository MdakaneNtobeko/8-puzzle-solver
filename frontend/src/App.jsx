import { useState } from "react";
import PuzzleBoard from "./components/PuzzleBoard.jsx";
import "./index.css";

function App() {
  const board = [1, 8, 5, 7, 0, 3, 4, 6, 2];
  return (
    <div className="App">
      <div className="container">
        <div className="header">
          <h1>8 Puzzle</h1>
          <h2>playing</h2>
        </div>

        <PuzzleBoard board={board} />

        <div className="game-stats">
          <div className="stat-card">
            <h2>Moves</h2>
            <h1>12</h1>
          </div>

          <div className="stat-card">
            <h2>Time</h2>
            <h1>12:05</h1>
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
