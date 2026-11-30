import { useState } from "react";
import PuzzleBoard from "./components/puzzleBoard.jsx";
import "./index.css";

function App() {
  const board = [1, 8, 5, 7, 0, 3, 4, 6, 2];
  return (
    <div className="App">
      <h1>8 Puzzle</h1>
      <PuzzleBoard board={board} />
    </div>
  );
}

export default App;
