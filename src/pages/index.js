import * as React from "react";
import "../styles/global.css";

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

const EMPTY_BOARD = Array(9).fill(null);

const calculateWinner = board => {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  return null;
};

const describeSquare = index => {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return `Row ${row}, Column ${col}`;
};

const IndexPage = () => {
  const [board, setBoard] = React.useState(EMPTY_BOARD);
  const [xIsNext, setXIsNext] = React.useState(true);
  const [history, setHistory] = React.useState([]);
  const [scores, setScores] = React.useState({ X: 0, O: 0, draws: 0 });
  const outcomeKeyRef = React.useRef(null);

  const winnerInfo = React.useMemo(() => calculateWinner(board), [board]);
  const isBoardFull = React.useMemo(() => board.every(Boolean), [board]);

  const outcomeKey = React.useMemo(() => {
    if (winnerInfo) {
      return `win-${winnerInfo.winner}-${board.join("")}`;
    }
    if (isBoardFull) {
      return `draw-${board.join("")}`;
    }
    return null;
  }, [winnerInfo, isBoardFull, board]);

  React.useEffect(() => {
    if (!outcomeKey) {
      outcomeKeyRef.current = null;
      return;
    }

    if (outcomeKeyRef.current === outcomeKey) {
      return;
    }

    outcomeKeyRef.current = outcomeKey;

    if (winnerInfo) {
      setScores(prev => ({
        ...prev,
        [winnerInfo.winner]: prev[winnerInfo.winner] + 1
      }));
    } else {
      setScores(prev => ({
        ...prev,
        draws: prev.draws + 1
      }));
    }
  }, [outcomeKey, winnerInfo]);

  const statusMessage = React.useMemo(() => {
    if (winnerInfo) {
      return `Winner: ${winnerInfo.winner}`;
    }
    if (isBoardFull) {
      return "It's a draw!";
    }
    return `Next player: ${xIsNext ? "X" : "O"}`;
  }, [winnerInfo, isBoardFull, xIsNext]);

  const handleSquareClick = index => {
    if (board[index] || winnerInfo) {
      return;
    }

    const player = xIsNext ? "X" : "O";

    setBoard(prev => {
      const next = [...prev];
      next[index] = player;
      return next;
    });

    setHistory(prev => [
      ...prev,
      {
        move: prev.length + 1,
        player,
        index,
        description: describeSquare(index)
      }
    ]);

    setXIsNext(prev => !prev);
  };

  const handleResetGame = () => {
    setBoard(EMPTY_BOARD);
    setXIsNext(true);
    setHistory([]);
  };

  const handleResetAll = () => {
    setScores({ X: 0, O: 0, draws: 0 });
    setBoard(EMPTY_BOARD);
    setXIsNext(true);
    setHistory([]);
  };

  return (
    <main className="page">
      <header className="page__header">
        <h1 className="page__title">Gatsby Tic Tac Toe</h1>
        <p className="page__subtitle">
          Challenge a friend in a polished, responsive Tic Tac Toe experience.
        </p>
      </header>

      <section className="game">
        <aside className="scoreboard">
          <div className="status">{statusMessage}</div>

          <div className="scoreboard__cards">
            <div className="score-card">
              <span>Player X</span>
              <span>{scores.X}</span>
            </div>
            <div className="score-card">
              <span>Player O</span>
              <span>{scores.O}</span>
            </div>
            <div className="score-card">
              <span>Draws</span>
              <span>{scores.draws}</span>
            </div>
          </div>

          <div className="controls">
            <button className="button" onClick={handleResetGame}>
              New Round
            </button>
            <button className="button" onClick={handleResetAll}>
              Reset Scores
            </button>
          </div>

          <div className="history">
            <h2 className="history__title">Move Log</h2>
            {history.length === 0 ? (
              <p className="history__empty">Make the first move to begin the match.</p>
            ) : (
              <ol className="history__list">
                {history.map(item => (
                  <li key={item.move} className="history__item">
                    <span>
                      Move {item.move}: {item.player}
                    </span>
                    <span className="history__meta">{item.description}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>

        <div className="board">
          {board.map((value, index) => {
            const isHighlight =
              winnerInfo?.line.includes(index) ?? false;
            return (
              <button
                key={index}
                className={`square${isHighlight ? " square--highlight" : ""}`}
                onClick={() => handleSquareClick(index)}
                disabled={Boolean(value) || Boolean(winnerInfo)}
                aria-label={value ? `${value} placed on ${describeSquare(index)}` : `Place ${xIsNext ? "X" : "O"} on ${describeSquare(index)}`}
              >
                {value}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};

export default IndexPage;

export const Head = () => (
  <>
    <title>Gatsby Tic Tac Toe</title>
    <meta
      name="description"
      content="Play a beautifully crafted Tic Tac Toe game powered by Gatsby."
    />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </>
);
