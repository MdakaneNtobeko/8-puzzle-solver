export const GOAL_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 0];

// Compare every tile with its expected position
export const isSolved = (board) => {
  return board.every((tile, index) => tile === GOAL_STATE[index]);
};
