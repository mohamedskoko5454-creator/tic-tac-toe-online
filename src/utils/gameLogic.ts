/**
 * Game Logic Utilities
 * 
 * This file contains all the game logic for Tic Tac Toe:
 * - Checking for wins
 * - Checking for draws
 * - Validating moves
 * 
 * The board is represented as a 9-character string where:
 * - 'X' = Player X's mark
 * - 'O' = Player O's mark  
 * - '.' = Empty cell
 * 
 * Board positions (indices 0-8):
 * [0][1][2]
 * [3][4][5]
 * [6][7][8]
 */

import { CellValue, PlayerRole, WinnerValue } from '../types/room';

/**
 * All possible winning combinations
 * Each array contains 3 indices that form a winning line
 */
const WINNING_LINES: number[][] = [
  // Horizontal lines
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  
  // Vertical lines
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  
  // Diagonal lines
  [0, 4, 8], // Top-left to bottom-right
  [2, 4, 6], // Top-right to bottom-left
];

/**
 * Check if a player has won the game
 * Returns the winning player's symbol, or null if no winner yet
 */
export function checkWinner(board: string): PlayerRole | null {
  // Check each possible winning line
  for (const [a, b, c] of WINNING_LINES) {
    // If all three cells in the line have the same non-empty value, we have a winner
    if (
      board[a] !== '.' && // Cell is not empty
      board[a] === board[b] && // All three cells match
      board[a] === board[c]
    ) {
      return board[a] as PlayerRole;
    }
  }
  
  // No winner found
  return null;
}

/**
 * Get the winning line indices if there's a winner
 * Returns the 3 indices of the winning line, or null if no winner
 * This is useful for highlighting the winning cells
 */
export function getWinningLine(board: string): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (
      board[a] !== '.' &&
      board[a] === board[b] &&
      board[a] === board[c]
    ) {
      return line;
    }
  }
  return null;
}

/**
 * Check if the game is a draw
 * A draw occurs when all cells are filled and there's no winner
 */
export function checkDraw(board: string): boolean {
  // First check if there's a winner - if so, it's not a draw
  if (checkWinner(board)) {
    return false;
  }
  
  // Check if all cells are filled (no empty '.' cells)
  return !board.includes('.');
}

/**
 * Check if a move is valid
 * A move is valid if:
 * 1. The game is in 'playing' status
 * 2. It's the player's turn
 * 3. The target cell is empty
 */
export function isValidMove(
  board: string,
  cellIndex: number,
  currentTurn: PlayerRole,
  playerRole: PlayerRole,
  gameStatus: string
): boolean {
  // Game must be in playing status
  if (gameStatus !== 'playing') {
    return false;
  }
  
  // Must be the player's turn
  if (currentTurn !== playerRole) {
    return false;
  }
  
  // Cell must be empty
  if (board[cellIndex] !== '.') {
    return false;
  }
  
  // Cell index must be valid (0-8)
  if (cellIndex < 0 || cellIndex > 8) {
    return false;
  }
  
  return true;
}

/**
 * Make a move on the board
 * Returns the new board string with the move applied
 */
export function makeMove(board: string, cellIndex: number, player: PlayerRole): string {
  // Convert string to array, make the move, convert back to string
  const boardArray = board.split('') as CellValue[];
  boardArray[cellIndex] = player;
  return boardArray.join('');
}

/**
 * Get the other player's symbol
 */
export function getOpponent(player: PlayerRole): PlayerRole {
  return player === 'X' ? 'O' : 'X';
}

/**
 * Determine the game result after a move
 * Returns an object with the new status and winner
 */
export function getGameResult(board: string): {
  status: 'playing' | 'finished';
  winner: WinnerValue;
} {
  // Check for a winner
  const winner = checkWinner(board);
  if (winner) {
    return { status: 'finished', winner };
  }
  
  // Check for a draw
  if (checkDraw(board)) {
    return { status: 'finished', winner: 'draw' };
  }
  
  // Game continues
  return { status: 'playing', winner: null };
}
