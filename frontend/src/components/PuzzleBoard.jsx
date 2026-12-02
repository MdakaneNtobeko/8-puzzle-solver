import React from "react";
import PuzzleTile from "./PuzzleTile.jsx";
import "./PuzzleBoard.css";

const PuzzleBoard = ({ board, onTileClick }) => {
  return (
    <div className="board">
      {board.map((number, index) => (
        <PuzzleTile
          key={index}
          number={number}
          onClick={() => onTileClick(index)}
        />
      ))}
    </div>
  );
};

export default PuzzleBoard;
