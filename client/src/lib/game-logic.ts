export type GameBoard = (0 | 1 | 2)[][];

export function createEmptyBoard(): GameBoard {
  return Array(6).fill(null).map(() => Array(7).fill(0));
}

export function makeMove(board: GameBoard, col: number, player: number): { success: boolean; row?: number } {
  if (col < 0 || col >= 7) return { success: false };
  
  for (let row = 5; row >= 0; row--) {
    if (board[row][col] === 0) {
      board[row][col] = player as 1 | 2;
      return { success: true, row };
    }
  }
  return { success: false };
}

export function checkWin(board: GameBoard, row: number, col: number, player: number): boolean {
  const directions = [
    [0, 1], [1, 0], [1, 1], [1, -1] // horizontal, vertical, diagonal
  ];
  
  for (const [dr, dc] of directions) {
    let count = 1;
    
    // Check positive direction
    for (let i = 1; i < 4; i++) {
      const newRow = row + dr * i;
      const newCol = col + dc * i;
      if (newRow < 0 || newRow >= 6 || newCol < 0 || newCol >= 7 || board[newRow][newCol] !== player) break;
      count++;
    }
    
    // Check negative direction
    for (let i = 1; i < 4; i++) {
      const newRow = row - dr * i;
      const newCol = col - dc * i;
      if (newRow < 0 || newRow >= 6 || newCol < 0 || newCol >= 7 || board[newRow][newCol] !== player) break;
      count++;
    }
    
    if (count >= 4) return true;
  }
  
  return false;
}

export function isBoardFull(board: GameBoard): boolean {
  return board[0].every(cell => cell !== 0);
}

export function getValidColumns(board: GameBoard): number[] {
  const validColumns: number[] = [];
  for (let col = 0; col < 7; col++) {
    if (board[0][col] === 0) {
      validColumns.push(col);
    }
  }
  return validColumns;
}
