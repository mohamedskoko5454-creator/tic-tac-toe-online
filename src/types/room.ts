/**
 * Room Types for Tic Tac Toe Online
 * 
 * This file defines all the TypeScript types used throughout the game.
 * These types ensure type safety and make the code easier to understand.
 */

// The possible symbols on the board: X, O, or empty (represented by '.')
export type CellValue = 'X' | 'O' | '.';

// The player roles in the game
export type PlayerRole = 'X' | 'O';

// The possible game statuses
export type GameStatus = 'waiting' | 'playing' | 'finished';

// The possible winner values
export type WinnerValue = 'X' | 'O' | 'draw' | null;

/**
 * Room interface - represents a game room in the database
 * 
 * This matches the structure of the 'rooms' table in Supabase
 */
export interface Room {
  // Unique identifier for the room (UUID format)
  id: string;
  
  // The shareable room code (4-8 uppercase letters/digits)
  code: string;
  
  // Name of Player X (first player to join)
  player_x_name: string | null;
  
  // Name of Player O (second player to join)
  player_o_name: string | null;
  
  // The game board as a 9-character string
  // Each character is 'X', 'O', or '.' (empty)
  // Index positions: 0-8 representing the 3x3 grid
  // [0][1][2]
  // [3][4][5]
  // [6][7][8]
  board: string;
  
  // Whose turn it is: 'X' or 'O'
  current_turn: PlayerRole;
  
  // Current game status
  status: GameStatus;
  
  // The winner of the game (null if game not finished or in progress)
  winner: WinnerValue;
  
  // Timestamp of last update
  updated_at: string;
}

/**
 * GameState interface - local game state for the React component
 * 
 * This combines room data with local player information
 */
export interface GameState {
  // The room data from Supabase
  room: Room | null;
  
  // The local player's role (X, O, or spectator)
  myRole: PlayerRole | 'spectator' | null;
  
  // The local player's name
  myName: string;
  
  // Loading state for UI feedback
  isLoading: boolean;
  
  // Error message to display
  error: string | null;
}

/**
 * Helper function to check if a cell value is a player symbol
 */
export function isPlayerSymbol(value: CellValue): value is PlayerRole {
  return value === 'X' || value === 'O';
}

/**
 * Helper function to convert board string to array
 */
export function boardToArray(board: string): CellValue[] {
  return board.split('') as CellValue[];
}

/**
 * Helper function to convert array back to board string
 */
export function arrayToBoard(arr: CellValue[]): string {
  return arr.join('');
}
