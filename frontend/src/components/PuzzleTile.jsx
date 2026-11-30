import React from "react";
import "./PuzzleTile.css";

const PuzzleTile = ({ number }) => {
  return (
    <div className={`tile ${number === 0 ? "empty" : ""}`}>
      {number !== 0 && number}
    </div>
  );
};

export default PuzzleTile;
