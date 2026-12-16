
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from algorithms.bfs import bfs
from algorithms.ucs import ucs
from algorithms.gbfs import gbfs
from algorithms.a_star import a_star
from utils.heuristics import build_goal_positions

app = FastAPI(title="8 Puzzle Solver")

# Allow the react development server and Vercel preview/production to communicate with this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SolveRequest(BaseModel):
    initial_state: list[int]
    goal_state: list[int]
    
# Add conversion and validation functions
def to_python_state(board: list[int]) -> str:
    """convert a frontend board into the Python string representation."""
    return "".join(
        "#" if tile == 0 else str(tile) for tile in board
    )
    
def to_frontend_state(state: str) -> list[int]:
    """convert a Python state string into a frontend board."""
    return [
        0 if tile == "#" else int(tile) for tile in state
    ]
    
def is_valid_board(board: list[int]) -> bool:
    """"Check that the board contains each number from 0 to 8 exactly one."""
    return len(board) == 9 and sorted(board) == list(range(9))

"""For a standard 3×3 puzzle, two boards are mutually solvable only if their inversion counts have the same parity (both even or both odd)."""
def inversion_parity(state: str) -> int:
    """Calculate the parity of a puzzle state's inversion count."""
    tiles = [tile for tile in state if tile != "#"]
    
    inversions = sum(
        tiles[i] > tiles[j]
        for i in range(len(tiles))
        for j in range(i + 1, len(tiles))
    )
    
    return inversions % 2


    

@app.post("/api/solve")
def solve_puzzle(request: SolveRequest):
    # Validate both boards.
    if not is_valid_board(request.initial_state):
        raise HTTPException(
            status_code=422,
            detail="Invalid initial board. It must contain numbers 0 to 8 exactly once."
        )
        
    if not is_valid_board(request.goal_state):
        raise HTTPException(
            status_code=422,
            detail="Invalid goal board. It must contain numbers 0 to 8 exactly once."
        )
        
    # Convert frontend boards to Python states.
    initial_state = to_python_state(request.initial_state)
    goal_state = to_python_state(request.goal_state)
    
    # Check whether the puzzle is solvable.
    if inversion_parity(initial_state) != inversion_parity(goal_state):
        raise HTTPException(
            status_code=422,
            detail="This initial board cannot reach the supplied goal board."
        )
        
    # Build goal positions for heuristic-based algorithms.
    goal_positions = build_goal_positions(goal_state)
    
    # Run the algorithms.
    raw_results = {
        "bfs": bfs(initial_state, goal_state),
        "ucs": ucs(initial_state, goal_state),
        "gbfs": gbfs(initial_state, goal_state, goal_positions),
        "astar": a_star(initial_state, goal_state, goal_positions),
    }
    
    # Convert the results into a format React can use.
    results = {}
    
    for algorithm, result in raw_results.items():
        
        if result is None:
            results[algorithm] = None
            continue
        
        results[algorithm] = {
            "path": [
                to_frontend_state(state)
                for state in result["path"]
            ],
            "moves": result["moves"],
            "cost": result["cost"],
            "solution_length": len(result["moves"]),
            "nodes_expanded": result["nodes_expanded"],
            "nodes_generated": result["nodes_generated"],
            "max_frontier_size": result["max_frontier_size"],
            "runtime_ms": result["runtime_ms"]
        }
        
    return results