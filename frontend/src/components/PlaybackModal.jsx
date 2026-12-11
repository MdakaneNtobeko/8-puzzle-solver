import { useState, useEffect, useCallback } from "react";
import {
  X,
  SkipBack,
  StepBack,
  Play,
  Pause,
  StepForward,
  SkipForward,
  Rewind,
  FastForward,
} from "lucide-react";

const SPEEDS = [0.25, 0.5, 1, 2, 4];

const PlaybackModal = ({ result, algorithmName, onClose }) => {
  const [currentStep, setCurrrentStep] = useState(0);
  const [speed, setStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);

  const path = result.path;
  const totalMoves = path.length - 1;
  const currentBoard = path[currentStep];

  const progress = totalMoves === 0 ? 100 : (currentStep / totalMoves) * 100;

  const isAtStart = currentStep === 0;
  const isAtEnd = currentStep === totalMoves;

  // Advance to the next state.
  const nextStep = useCallback(() => {
    setCurrrentStep((previousStep) => Math.min(previousStep + 1, totalMoves));
  }, [totalMoves]);

  // Return to the previous state.
  const previousStep = useCallback(() => {
    setCurrrentStep((previousStep) => Math.max(previousStep - 1, 0));
  }, []);

  //Automatically advance while the playback is active.
  useEffect(() => {
    if (!isPlaying || isAtEnd) return;

    const interval = setInterval(() => {
      setCurrrentStep((previousStep) => {
        const next = Math.min(previousStep + 1, totalMoves);

        if (next === totalMoves) {
          setIsPlaying(false);
        }

        return next;
      });
    }, 1000 / speed);

    return () => clearInterval(interval);
  }, [isPlaying, isAtEnd, speed, totalMoves]);

  // Pause playback when the modal closes or Escape is pressed.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  // Manual stepping stops automatic playback.
  const stepForward = () => {
    setIsPlaying(false);
    nextStep();
  };

  const stepBackward = () => {
    setIsPlaying(false);
    previousStep();
  };

  const togglePlayback = () => {
    if (isAtEnd) {
      setCurrrentStep(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((previous) => !previous);
    }
  };

  const changeSpeed = (direction) => {
    const currentIndex = SPEEDS.indexOf(speed);
    const nextIndex = Math.max(
      0,
      Math.min(SPEEDS.length - 1, currentIndex + direction),
    );

    setSpeed(SPEEDS[nextIndex]);
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const currentMove =
    currentStep === 0 ? "Initial state" : result.moves[currentStep - 1];

  return (
    <div className="playback-overlay">
      <div className="header">
        <h1>Solution Playback</h1>
        <h2>playing</h2>
      </div>

      <PuzzleBoard board={board} onTileClick={moveTile} />

      <div className="animation-progress">
        <div className="progress-tracker">
          <h2>Step 8 of 20</h2>
          <h2>40%</h2>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: "40%" }}></div>
        </div>
      </div>

      <div className="controls">
        <button>Shuffle</button>
        <button>Reset</button>
        <button>Undo</button>
        <button>{loading ? "Solving..." : "Solve"}</button>
      </div>
    </div>
  );
};

export default PlaybackModal;
