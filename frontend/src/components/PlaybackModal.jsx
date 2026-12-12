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
import "./PlaybackModal.css";

const SPEEDS = [0.25, 0.5, 1, 2, 4];

const PlaybackModal = ({ result, algorithmName, onClose }) => {
  const [currentStep, setCurrrentStep] = useState(0);
  const [speed, setSpeed] = useState(1);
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
    <div className="playback-overlay" onMouseDown={handleBackdropClick}>
      <div
        className="playback-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="playback-title"
      >
        <div className="playback-header">
          <div>
            <h2 id="playback-title">{algorithmName}</h2>
            <p>Solution Playback</p>
          </div>

          <button
            className="playback-icon-button close-button"
            onClick={onClose}
            aria-label="Close playback"
          >
            <X size={22} />
          </button>
        </div>

        <div className="playback-board-section">
          <div className="playback-board">
            {currentBoard.map((tile, index) => (
              <div
                className={`playback-tile ${tile === 0 ? "empty-tile" : ""}`}
                key={index}
              >
                {tile !== 0 && tile}
              </div>
            ))}
          </div>

          <div className="playback-move">
            <span>Current move</span>
            <strong>{currentMove || "Initial state"}</strong>
          </div>
        </div>

        <div className="playback-progress-section">
          <div className="playback-progress-labels">
            <strong>
              Step {currentStep} of {totalMoves}
            </strong>
            <strong>{Math.round(progress)}%</strong>
          </div>

          <div
            className="playback-progress-track"
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Solution progress"
          >
            <div
              className="playback-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="playback-progress-labels progress-endpoints">
            <span>Initial state</span>
            <span>Goal state</span>
          </div>
        </div>

        <div className="playback-speed">
          <div>
            <span>Playback speed</span>
            <strong>{speed}×</strong>
          </div>

          <div className="speed-controls">
            <button
              className="playback-icon-button"
              onClick={() => changeSpeed(-1)}
              disabled={speed === SPEEDS[0]}
              aria-label="Slow down"
              title="Slow down"
            >
              <Rewind size={19} />
            </button>

            <button
              className="playback-icon-button"
              onClick={() => changeSpeed(1)}
              disabled={speed === SPEEDS[SPEEDS.length - 1]}
              aria-label="Increase speed"
              title="Increase speed"
            >
              <FastForward size={19} />
            </button>
          </div>
        </div>

        <div className="playback-controls">
          <button
            className="playback-icon-button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep(0);
            }}
            disabled={isAtStart}
            aria-label="Go to beginning"
            title="Go to beginning"
          >
            <SkipBack size={20} />
          </button>

          <button
            className="playback-icon-button"
            onClick={stepBackward}
            disabled={isAtStart}
            aria-label="Previous move"
            title="Previous move"
          >
            <StepBack size={21} />
          </button>

          <button
            className="playback-play-button"
            onClick={togglePlayback}
            aria-label={isPlaying ? "Pause playback" : "Play playback"}
            title={isPlaying ? "Pause" : isAtEnd ? "Replay" : "Play"}
          >
            {isPlaying ? <Pause size={23} /> : <Play size={23} />}
          </button>

          <button
            className="playback-icon-button"
            onClick={stepForward}
            disabled={isAtEnd}
            aria-label="Next move"
            title="Next move"
          >
            <StepForward size={21} />
          </button>

          <button
            className="playback-icon-button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep(totalMoves);
            }}
            disabled={isAtEnd}
            aria-label="Go to end"
            title="Go to end"
          >
            <SkipForward size={20} />
          </button>
        </div>

        <div className="playback-summary">
          <div>
            <span>Solution length</span>
            <strong>{result.solution_length} moves</strong>
          </div>

          <div>
            <span>Solution cost</span>
            <strong>{result.cost}</strong>
          </div>

          <div>
            <span>Runtime</span>
            <strong>{result.runtime_ms.toFixed(2)} ms</strong>
          </div>
        </div>

        {isAtEnd && <p className="playback-complete">Solution completed!</p>}
      </div>
    </div>
  );
};

export default PlaybackModal;
