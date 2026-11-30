import React from "react";
import PuzzleTile from "./PuzzleTile.jsx";
import "./PuzzleBoard.css";

const PuzzleBoard = ({ board }) => {
  return (
    <div className="board">
      {board.map((number, index) => (
        <PuzzleTile key={index} number={number} />
      ))}
    </div>
  );
};

export default PuzzleBoard;
