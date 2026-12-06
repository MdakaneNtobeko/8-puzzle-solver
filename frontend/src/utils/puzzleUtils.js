export const validMoves = (state) => {
  const emptyIndex = state.indexOf(0);

  const row = Math.floor(emptyIndex / 3);
  const col = emptyIndex % 3;

  const moves = [];

  if (row > 0) moves.push("UP");
  if (row < 2) moves.push("DOWN");
  if (col > 0) moves.push("LEFT");
  if (col < 2) moves.push("RIGHT");

  return moves;
};

export const applyMove = (state, move) => {
  const emptyIndex = state.indexOf(0);

  const offsets = {
    UP: -3,
    DOWN: 3,
    LEFT: -1,
    RIGHT: 1,
  };

  const targetIndex = emptyIndex + offsets[move];

  const newState = [...state];

  [newState[emptyIndex], newState[targetIndex]] = [
    newState[targetIndex],
    newState[emptyIndex],
  ];

  return newState;
};

export const generateBoard = (goalState, k) => {
  // Random walk of k moves from the goal, never revisiting a state. If the move gets stuck, restart it.
  while (true) {
    let state = [...goalState];
    let seen = new Set([state.join(",")]);

    for (let i = 0; i < k; i++) {
      const options = [];

      for (const move of validMoves(state)) {
        const nextState = applyMove(state, move);
        const key = nextState.join(",");

        if (!seen.has(key)) {
          options.push(nextState);
        }
      }

      if (options.length === 0) {
        break;
      }

      state = options[Math.floor(Math.random() * options.length)];
      seen.add(state.join(","));
    }

    if (seen.size === k + 1) {
      return state;
    }
  }
};
