/**
 * Room Service
 * 
 * This service file handles all Supabase database operations for game rooms.
 * It provides a clean API for the React components to interact with the database.
 * 
 * All functions are async and return either data or throw errors that
 * should be caught and handled by the calling components.
 */

import { supabase } from '../supabaseClient';
import { Room, PlayerRole, WinnerValue } from '../types/room';
import { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Generate a random room code
 * Creates a 6-character code using uppercase letters and numbers
 */
export function generateRoomCode(): string {
  // Characters to use in the room code (no confusing characters like 0/O, 1/I/L)
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';

  // Generate 6 random characters
  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    code += chars[randomIndex];
  }

  return code;
}

/**
 * Check if a room with the given code already exists
 * Returns the room if found, null otherwise
 */
export async function findRoomByCode(code: string): Promise<Room | null> {
  // Query the rooms table for a room with this code
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', code.toUpperCase())
    .maybeSingle(); // Use maybeSingle instead of single to avoid error when not found

  if (error) {
    console.error('Error finding room:', error);
    throw new Error('Failed to check room availability');
  }

  return data as Room | null;
}

/**
 * Create a new game room
 * The creator becomes Player X and waits for Player O to join
 */
export async function createRoom(code: string, playerName: string): Promise<Room> {
  const maxRetries = 3;
  let currentCode = code;
  let attempts = 0;

  while (attempts < maxRetries) {
    try {
      // Ensure the code is uppercase
      const upperCode = currentCode.toUpperCase();

      // Create the room with initial values
      const newRoom = {
        code: upperCode,
        player_x_name: playerName,
        player_o_name: null,
        board: '.........', // 9 empty cells
        current_turn: 'X' as PlayerRole,
        status: 'waiting' as const,
        winner: null,
      };

      // Insert the room into the database
      const { data, error } = await supabase
        .from('rooms')
        .insert(newRoom)
        .select()
        .single();

      if (error) {
        // Check if the error is due to duplicate code
        if (error.code === '23505') {
          console.log(`Room code ${upperCode} already exists, retrying with new code...`);
          // Generate a new code for the next attempt
          currentCode = generateRoomCode();
          attempts++;
          continue;
        }
        console.error('Error creating room:', error);
        throw new Error('Failed to create room');
      }

      return data as Room;
    } catch (err: any) {
      if (attempts === maxRetries - 1) throw err;
      // If it's a supabase error we already handled it with 'continue'
      // If it's another error, rethrow
      if (!err.message?.includes('duplicate')) throw err;
    }
  }

  throw new Error('Failed to create room after multiple attempts');
}

/**
 * Join an existing room as Player O
 * Updates the room with the new player's name and changes status to 'playing'
 */
export async function joinRoom(roomId: string, playerName: string): Promise<Room> {
  // Update the room to add Player O and start the game
  const { data, error } = await supabase
    .from('rooms')
    .update({
      player_o_name: playerName,
      status: 'playing',
      updated_at: new Date().toISOString(),
    })
    .eq('id', roomId)
    .select()
    .single();

  if (error) {
    console.error('Error joining room:', error);
    throw new Error('Failed to join room');
  }

  return data as Room;
}

/**
 * Get a room by its ID
 */
export async function getRoomById(roomId: string): Promise<Room | null> {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching room:', error);
    throw new Error('Failed to fetch room');
  }

  return data as Room | null;
}

/**
 * Update the game state after a move
 * This is called when a player makes a move on the board
 */
export async function updateGameState(
  roomId: string,
  board: string,
  currentTurn: PlayerRole,
  status: 'playing' | 'finished',
  winner: WinnerValue
): Promise<Room> {
  const { data, error } = await supabase
    .from('rooms')
    .update({
      board,
      current_turn: currentTurn,
      status,
      winner,
      updated_at: new Date().toISOString(),
    })
    .eq('id', roomId)
    .select()
    .single();

  if (error) {
    console.error('Error updating game state:', error);
    throw new Error('Failed to update game');
  }

  return data as Room;
}

/**
 * Reset a room for a new game (Play Again)
 * Keeps the same players but resets the board
 */
export async function resetRoom(roomId: string): Promise<Room> {
  const { data, error } = await supabase
    .from('rooms')
    .update({
      board: '.........',
      current_turn: 'X',
      status: 'playing',
      winner: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', roomId)
    .select()
    .single();

  if (error) {
    console.error('Error resetting room:', error);
    throw new Error('Failed to reset game');
  }

  return data as Room;
}

/**
 * Subscribe to real-time updates for a specific room
 * This allows both players to see each other's moves instantly
 * 
 * @param roomId - The ID of the room to subscribe to
 * @param onUpdate - Callback function called when the room is updated
 * @returns The subscription channel (call .unsubscribe() to clean up)
 */
export function subscribeToRoom(
  roomId: string,
  onUpdate: (room: Room) => void
): RealtimeChannel {
  // Create a unique channel name for this room
  const channel = supabase
    .channel(`room-${roomId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE', // Listen for updates only
        schema: 'public',
        table: 'rooms',
        filter: `id=eq.${roomId}`, // Only this specific room
      },
      (payload) => {
        // When the room is updated, call the callback with the new data
        console.log('Room updated:', payload.new);
        onUpdate(payload.new as Room);
      }
    )
    .subscribe((status) => {
      console.log('Subscription status:', status);
    });

  return channel;
}

/**
 * Unsubscribe from room updates
 * Call this when leaving the game screen to clean up resources
 */
export async function unsubscribeFromRoom(channel: RealtimeChannel): Promise<void> {
  await supabase.removeChannel(channel);
}
