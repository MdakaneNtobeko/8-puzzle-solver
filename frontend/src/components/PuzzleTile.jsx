import React from "react";
import "./PuzzleTile.css";

const PuzzleTile = ({ number, onClick }) => {
  return (
    <div
      className={`tile ${number === 0 ? "empty" : ""}`}
      onClick={number !== 0 ? onClick : undefined}
    >
      {number !== 0 && number}
    </div>
  );
};

export default PuzzleTile;
