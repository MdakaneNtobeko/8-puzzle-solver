export const GOAL_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 0];

// Compare every tile with its expected position
export const isSolved = (board) => {
  return board.every((tile, index) => tile === GOAL_STATE[index]);
};

export const formatTime = (milliseconds) => {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};
