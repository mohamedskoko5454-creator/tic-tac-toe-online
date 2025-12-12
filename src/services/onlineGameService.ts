/**
 * Online Game Service
 * 
 * Handles real-time multiplayer game functionality with Supabase
 */

import { supabase } from '../supabaseClient';

// Generate room code
export const generateRoomCode = (): string => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Get user ID from localStorage
export const getUserId = (): string => {
    let id = localStorage.getItem('saadoun_user_id');
    if (!id) {
        id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('saadoun_user_id', id);
    }
    return id;
};

// Get user name
export const getUserName = (): string => {
    return localStorage.getItem('saadoun_player_name') || 'لاعب';
};

// =====================================================
// GENERIC GAME ROOM FUNCTIONS
// =====================================================

export interface GameRoom {
    id: string;
    room_code: string;
    game_type: string;
    player1_id: string;
    player1_name: string;
    player2_id: string | null;
    player2_name: string | null;
    status: 'waiting' | 'playing' | 'finished';
    current_turn: string | null;
    winner_id: string | null;
    game_state: any;
    created_at: string;
}

// Create a new game room
export async function createGameRoom(gameType: string): Promise<GameRoom | null> {
    const userId = getUserId();
    const userName = getUserName();
    const roomCode = generateRoomCode();

    try {
        const { data, error } = await supabase
            .from('game_rooms')
            .insert({
                room_code: roomCode,
                game_type: gameType,
                player1_id: userId,
                player1_name: userName,
                status: 'waiting',
                current_turn: userId,
                game_state: {}
            })
            .select()
            .single();

        if (error) throw error;
        return data as GameRoom;
    } catch (err) {
        console.error('Error creating room:', err);
        return null;
    }
}

// Join a game room
export async function joinGameRoom(roomCode: string): Promise<GameRoom | null> {
    const userId = getUserId();
    const userName = getUserName();

    try {
        // First, fetch the room
        const { data: room, error: fetchError } = await supabase
            .from('game_rooms')
            .select('*')
            .eq('room_code', roomCode.toUpperCase())
            .eq('status', 'waiting')
            .single();

        if (fetchError || !room) {
            console.error('Room not found or not available');
            return null;
        }

        // Join as player 2
        const { data, error } = await supabase
            .from('game_rooms')
            .update({
                player2_id: userId,
                player2_name: userName,
                status: 'playing'
            })
            .eq('id', room.id)
            .select()
            .single();

        if (error) throw error;
        return data as GameRoom;
    } catch (err) {
        console.error('Error joining room:', err);
        return null;
    }
}

// Get room by code
export async function getRoomByCode(roomCode: string): Promise<GameRoom | null> {
    try {
        const { data, error } = await supabase
            .from('game_rooms')
            .select('*')
            .eq('room_code', roomCode.toUpperCase())
            .single();

        if (error) throw error;
        return data as GameRoom;
    } catch (err) {
        console.error('Error fetching room:', err);
        return null;
    }
}

// Update game state
export async function updateGameState(roomId: string, gameState: any, currentTurn?: string): Promise<boolean> {
    try {
        const { error } = await supabase
            .from('game_rooms')
            .update({
                game_state: gameState,
                ...(currentTurn && { current_turn: currentTurn })
            })
            .eq('id', roomId);

        if (error) throw error;
        return true;
    } catch (err) {
        console.error('Error updating game state:', err);
        return false;
    }
}

// End game
export async function endGame(roomId: string, winnerId: string | null): Promise<boolean> {
    try {
        const { error } = await supabase
            .from('game_rooms')
            .update({
                status: 'finished',
                winner_id: winnerId,
                finished_at: new Date().toISOString()
            })
            .eq('id', roomId);

        if (error) throw error;
        return true;
    } catch (err) {
        console.error('Error ending game:', err);
        return false;
    }
}

// Subscribe to room changes
export function subscribeToRoom(roomId: string, callback: (room: GameRoom) => void) {
    const channel = supabase
        .channel(`room:${roomId}`)
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'game_rooms',
            filter: `id=eq.${roomId}`
        }, (payload) => {
            callback(payload.new as GameRoom);
        })
        .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
}

// List available rooms for a game type
export async function listAvailableRooms(gameType: string): Promise<GameRoom[]> {
    try {
        const { data, error } = await supabase
            .from('game_rooms')
            .select('*')
            .eq('game_type', gameType)
            .eq('status', 'waiting')
            .order('created_at', { ascending: false })
            .limit(10);

        if (error) throw error;
        return data as GameRoom[];
    } catch (err) {
        console.error('Error listing rooms:', err);
        return [];
    }
}

// =====================================================
// DOMINO SPECIFIC FUNCTIONS
// =====================================================

export interface DominoRoom {
    id: string;
    room_code: string;
    player1_id: string;
    player1_name: string;
    player1_hand: any[];
    player2_id: string | null;
    player2_name: string | null;
    player2_hand: any[];
    status: 'waiting' | 'playing' | 'finished';
    current_turn: string | null;
    board_pieces: any[];
    boneyard: any[];
    left_end: number | null;
    right_end: number | null;
    winner_id: string | null;
}

// Generate all domino pieces
function generateDominoPieces(): { id: number; left: number; right: number }[] {
    const pieces: { id: number; left: number; right: number }[] = [];
    let id = 0;
    for (let i = 0; i <= 6; i++) {
        for (let j = i; j <= 6; j++) {
            pieces.push({ id: id++, left: i, right: j });
        }
    }
    return pieces;
}

// Shuffle array
function shuffle<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Create domino room
export async function createDominoRoom(): Promise<DominoRoom | null> {
    const userId = getUserId();
    const userName = getUserName();
    const roomCode = generateRoomCode();

    const pieces = shuffle(generateDominoPieces());
    const player1Hand = pieces.slice(0, 7);
    const boneyard = pieces.slice(14); // Reserve for 2 players

    try {
        const { data, error } = await supabase
            .from('domino_rooms')
            .insert({
                room_code: roomCode,
                player1_id: userId,
                player1_name: userName,
                player1_hand: player1Hand,
                boneyard: boneyard,
                status: 'waiting'
            })
            .select()
            .single();

        if (error) throw error;
        return data as DominoRoom;
    } catch (err) {
        console.error('Error creating domino room:', err);
        return null;
    }
}

// Join domino room
export async function joinDominoRoom(roomCode: string): Promise<DominoRoom | null> {
    const userId = getUserId();
    const userName = getUserName();

    try {
        const { data: room, error: fetchError } = await supabase
            .from('domino_rooms')
            .select('*')
            .eq('room_code', roomCode.toUpperCase())
            .eq('status', 'waiting')
            .single();

        if (fetchError || !room) return null;

        // Deal player 2's hand from boneyard
        const boneyard = room.boneyard as any[];
        const player2Hand = boneyard.slice(0, 7);
        const newBoneyard = boneyard.slice(7);

        const { data, error } = await supabase
            .from('domino_rooms')
            .update({
                player2_id: userId,
                player2_name: userName,
                player2_hand: player2Hand,
                boneyard: newBoneyard,
                status: 'playing',
                current_turn: room.player1_id
            })
            .eq('id', room.id)
            .select()
            .single();

        if (error) throw error;
        return data as DominoRoom;
    } catch (err) {
        console.error('Error joining domino room:', err);
        return null;
    }
}

// Subscribe to domino room
export function subscribeToDominoRoom(roomId: string, callback: (room: DominoRoom) => void) {
    const channel = supabase
        .channel(`domino:${roomId}`)
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'domino_rooms',
            filter: `id=eq.${roomId}`
        }, (payload) => {
            callback(payload.new as DominoRoom);
        })
        .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
}

// Update domino game
export async function updateDominoGame(
    roomId: string,
    updates: Partial<DominoRoom>
): Promise<boolean> {
    try {
        const { error } = await supabase
            .from('domino_rooms')
            .update(updates)
            .eq('id', roomId);

        if (error) throw error;
        return true;
    } catch (err) {
        console.error('Error updating domino game:', err);
        return false;
    }
}

// =====================================================
// UNO SPECIFIC FUNCTIONS
// =====================================================

export interface UnoRoom {
    id: string;
    room_code: string;
    player1_id: string;
    player1_name: string;
    player1_hand: any[];
    player2_id: string | null;
    player2_name: string | null;
    player2_hand: any[];
    status: 'waiting' | 'playing' | 'finished';
    current_turn: string | null;
    direction: number;
    current_color: string | null;
    discard_pile: any[];
    deck: any[];
    pending_draw: number;
    winner_id: string | null;
}

// Create UNO room
export async function createUnoRoom(): Promise<UnoRoom | null> {
    const userId = getUserId();
    const userName = getUserName();
    const roomCode = generateRoomCode();

    // Generate UNO deck
    type CardColor = 'red' | 'blue' | 'green' | 'yellow' | 'wild';
    type CardValue = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'skip' | 'reverse' | '+2' | 'wild' | '+4';

    interface Card {
        id: number;
        color: CardColor;
        value: CardValue;
    }

    const colors: CardColor[] = ['red', 'blue', 'green', 'yellow'];
    const values: CardValue[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'reverse', '+2'];

    const deck: Card[] = [];
    let id = 0;

    for (const color of colors) {
        for (const value of values) {
            deck.push({ id: id++, color, value });
            if (value !== '0') deck.push({ id: id++, color, value });
        }
    }
    for (let i = 0; i < 4; i++) {
        deck.push({ id: id++, color: 'wild', value: 'wild' });
        deck.push({ id: id++, color: 'wild', value: '+4' });
    }

    const shuffled = shuffle(deck);
    const player1Hand = shuffled.slice(0, 7);
    let rest = shuffled.slice(7);

    const firstCard = rest.find(c => c.color !== 'wild') || rest[0];
    rest = rest.filter(c => c.id !== firstCard.id);

    try {
        const { data, error } = await supabase
            .from('uno_rooms')
            .insert({
                room_code: roomCode,
                player1_id: userId,
                player1_name: userName,
                player1_hand: player1Hand,
                deck: rest,
                discard_pile: [firstCard],
                current_color: firstCard.color === 'wild' ? 'red' : firstCard.color,
                status: 'waiting'
            })
            .select()
            .single();

        if (error) throw error;
        return data as UnoRoom;
    } catch (err) {
        console.error('Error creating UNO room:', err);
        return null;
    }
}

// Join UNO room
export async function joinUnoRoom(roomCode: string): Promise<UnoRoom | null> {
    const userId = getUserId();
    const userName = getUserName();

    try {
        const { data: room, error: fetchError } = await supabase
            .from('uno_rooms')
            .select('*')
            .eq('room_code', roomCode.toUpperCase())
            .eq('status', 'waiting')
            .single();

        if (fetchError || !room) return null;

        const deck = room.deck as any[];
        const player2Hand = deck.slice(0, 7);
        const newDeck = deck.slice(7);

        const { data, error } = await supabase
            .from('uno_rooms')
            .update({
                player2_id: userId,
                player2_name: userName,
                player2_hand: player2Hand,
                deck: newDeck,
                status: 'playing',
                current_turn: room.player1_id
            })
            .eq('id', room.id)
            .select()
            .single();

        if (error) throw error;
        return data as UnoRoom;
    } catch (err) {
        console.error('Error joining UNO room:', err);
        return null;
    }
}

// Subscribe to UNO room
export function subscribeToUnoRoom(roomId: string, callback: (room: UnoRoom) => void) {
    const channel = supabase
        .channel(`uno:${roomId}`)
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'uno_rooms',
            filter: `id=eq.${roomId}`
        }, (payload) => {
            callback(payload.new as UnoRoom);
        })
        .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
}

// Update UNO game
export async function updateUnoGame(
    roomId: string,
    updates: Partial<UnoRoom>
): Promise<boolean> {
    try {
        const { error } = await supabase
            .from('uno_rooms')
            .update(updates)
            .eq('id', roomId);

        if (error) throw error;
        return true;
    } catch (err) {
        console.error('Error updating UNO game:', err);
        return false;
    }
}
