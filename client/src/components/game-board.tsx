import type { GameState } from "@shared/schema";

interface GameBoardProps {
  gameState: GameState;
  onCellClick: (col: number) => void;
  disabled?: boolean;
}

export default function GameBoard({ gameState, onCellClick, disabled }: GameBoardProps) {
  const { board, lastMove } = gameState;

  const getCellClass = (row: number, col: number) => {
    const cellValue = board[row][col];
    const isLastMove = lastMove?.row === row && lastMove?.col === col;
    
    let baseClass = "game-piece";
    
    if (cellValue === 0) {
      baseClass += " empty";
    } else if (cellValue === 1) {
      baseClass += " blue";
    } else {
      baseClass += " red";
    }
    
    if (isLastMove) {
      baseClass += " ring-2 ring-yellow-400";
    }
    
    if (disabled && cellValue === 0) {
      baseClass += " opacity-50 cursor-not-allowed";
    }
    
    return baseClass;
  };

  const handleCellClick = (row: number, col: number) => {
    if (disabled || board[row][col] !== 0) return;
    
    // Only allow clicking on the bottom-most empty cell in a column
    const isBottomMost = row === 5 || board[row + 1][col] !== 0;
    if (!isBottomMost) return;
    
    onCellClick(col);
  };

  return (
    <div className="game-board">
      <div className="grid grid-cols-7 gap-2">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={getCellClass(rowIndex, colIndex)}
              onClick={() => handleCellClick(rowIndex, colIndex)}
              data-testid={`cell-${rowIndex}-${colIndex}`}
              data-row={rowIndex}
              data-col={colIndex}
            />
          ))
        )}
      </div>
    </div>
  );
}
