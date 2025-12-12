/**
 * Truth or Dare Room Service
 * 
 * Manages online Truth or Dare rooms
 * Uses Supabase if available, falls back to local simulation
 */

import { supabase } from '../supabaseClient';

export interface TruthDareRoom {
    id: string;
    code: string;
    host_name: string;
    players: TruthDarePlayer[];
    category: 'mild' | 'medium' | 'spicy' | 'all';
    status: 'waiting' | 'playing' | 'finished';
    current_asker_index: number | null;
    current_answerer_index: number | null;
    current_question: string | null;
    current_question_type: 'truth' | 'dare' | null;
    spin_rotation: number;
    created_at: string;
    updated_at: string;
}

export interface TruthDarePlayer {
    id: string;
    name: string;
    emoji: string;
    color: string;
    joinedAt: number;
}

const PLAYER_COLORS = [
    'from-red-400 to-pink-500',
    'from-blue-400 to-indigo-500',
    'from-green-400 to-emerald-500',
    'from-yellow-400 to-orange-500',
    'from-purple-400 to-violet-500',
    'from-cyan-400 to-teal-500',
    'from-rose-400 to-red-500',
    'from-lime-400 to-green-500',
    'from-amber-400 to-yellow-500',
    'from-fuchsia-400 to-purple-500',
    'from-sky-400 to-blue-500',
    'from-orange-400 to-red-500',
];

const PLAYER_EMOJIS = ['😀', '😎', '🤩', '😜', '🥳', '😇', '🤪', '😈', '🦊', '🐱', '🦁', '🐸'];

const ROOMS_STORAGE_KEY = 'td-rooms';

// Check if Supabase table exists
let supabaseAvailable: boolean | null = null;

async function checkSupabaseAvailable(): Promise<boolean> {
    if (supabaseAvailable !== null) return supabaseAvailable;

    try {
        const { error } = await supabase
            .from('truth_dare_rooms')
            .select('id')
            .limit(1);

        supabaseAvailable = !error || !error.message.includes('relation');
        return supabaseAvailable;
    } catch {
        supabaseAvailable = false;
        return false;
    }
}

// Local storage helpers
function getLocalRooms(): Record<string, TruthDareRoom> {
    try {
        const saved = localStorage.getItem(ROOMS_STORAGE_KEY);
        return saved ? JSON.parse(saved) : {};
    } catch {
        return {};
    }
}

function saveLocalRooms(rooms: Record<string, TruthDareRoom>): void {
    localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
}

function getLocalRoom(id: string): TruthDareRoom | null {
    const rooms = getLocalRooms();
    return rooms[id] || null;
}

function saveLocalRoom(room: TruthDareRoom): void {
    const rooms = getLocalRooms();
    rooms[room.id] = room;
    saveLocalRooms(rooms);

    // Broadcast update
    broadcastRoomUpdate(room);
}

// BroadcastChannel for same-device sync
let broadcastChannel: BroadcastChannel | null = null;
const roomCallbacks: Map<string, (room: TruthDareRoom) => void> = new Map();

function getBroadcastChannel(): BroadcastChannel {
    if (!broadcastChannel) {
        broadcastChannel = new BroadcastChannel('td-rooms-channel');
        broadcastChannel.onmessage = (event) => {
            const room = event.data as TruthDareRoom;
            const callback = roomCallbacks.get(room.id);
            if (callback) {
                callback(room);
            }
        };
    }
    return broadcastChannel;
}

function broadcastRoomUpdate(room: TruthDareRoom): void {
    try {
        getBroadcastChannel().postMessage(room);
    } catch {
        // BroadcastChannel not supported
    }
}

/**
 * Generate room code
 */
export function generateTDRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
}

/**
 * Create a new room
 */
export async function createTDRoom(hostName: string, category: 'mild' | 'medium' | 'spicy' | 'all' = 'all'): Promise<TruthDareRoom> {
    const code = generateTDRoomCode();
    const hostPlayer: TruthDarePlayer = {
        id: Date.now().toString(),
        name: hostName,
        emoji: PLAYER_EMOJIS[0],
        color: PLAYER_COLORS[0],
        joinedAt: Date.now(),
    };

    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            const { data, error } = await supabase
                .from('truth_dare_rooms')
                .insert({
                    code,
                    host_name: hostName,
                    players: [hostPlayer],
                    category,
                    status: 'waiting',
                    current_asker_index: null,
                    current_answerer_index: null,
                    current_question: null,
                    current_question_type: null,
                    spin_rotation: 0,
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.warn('Supabase failed, using local storage:', error);
            supabaseAvailable = false;
        }
    }

    // Fallback to local storage
    const room: TruthDareRoom = {
        id: Date.now().toString(),
        code,
        host_name: hostName,
        players: [hostPlayer],
        category,
        status: 'waiting',
        current_asker_index: null,
        current_answerer_index: null,
        current_question: null,
        current_question_type: null,
        spin_rotation: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };

    saveLocalRoom(room);
    return room;
}

/**
 * Find room by code
 */
export async function findTDRoomByCode(code: string): Promise<TruthDareRoom | null> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            const { data, error } = await supabase
                .from('truth_dare_rooms')
                .select()
                .eq('code', code.toUpperCase())
                .single();

            if (!error && data) return data;
        } catch {
            // Fall through to local
        }
    }

    // Check local rooms
    const rooms = getLocalRooms();
    const room = Object.values(rooms).find(r => r.code === code.toUpperCase());
    return room || null;
}

/**
 * Join a room
 */
export async function joinTDRoom(roomId: string, playerName: string): Promise<TruthDareRoom> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            const { data: room, error: fetchError } = await supabase
                .from('truth_dare_rooms')
                .select()
                .eq('id', roomId)
                .single();

            if (fetchError) throw fetchError;

            const players = room.players || [];

            if (players.find((p: TruthDarePlayer) => p.name === playerName)) {
                return room;
            }

            const newPlayer: TruthDarePlayer = {
                id: Date.now().toString(),
                name: playerName,
                emoji: PLAYER_EMOJIS[players.length % PLAYER_EMOJIS.length],
                color: PLAYER_COLORS[players.length % PLAYER_COLORS.length],
                joinedAt: Date.now(),
            };

            const { data, error } = await supabase
                .from('truth_dare_rooms')
                .update({
                    players: [...players, newPlayer],
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roomId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch {
            // Fall through to local
        }
    }

    // Local fallback
    const room = getLocalRoom(roomId);
    if (!room) throw new Error('Room not found');

    if (room.players.find(p => p.name === playerName)) {
        return room;
    }

    const newPlayer: TruthDarePlayer = {
        id: Date.now().toString(),
        name: playerName,
        emoji: PLAYER_EMOJIS[room.players.length % PLAYER_EMOJIS.length],
        color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
        joinedAt: Date.now(),
    };

    room.players.push(newPlayer);
    room.updated_at = new Date().toISOString();
    saveLocalRoom(room);

    return room;
}

/**
 * Leave a room
 */
export async function leaveTDRoom(roomId: string, playerName: string): Promise<void> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            const { data: room } = await supabase
                .from('truth_dare_rooms')
                .select()
                .eq('id', roomId)
                .single();

            if (!room) return;

            const players = room.players.filter((p: TruthDarePlayer) => p.name !== playerName);

            if (players.length === 0) {
                await supabase.from('truth_dare_rooms').delete().eq('id', roomId);
            } else {
                await supabase
                    .from('truth_dare_rooms')
                    .update({ players, updated_at: new Date().toISOString() })
                    .eq('id', roomId);
            }
            return;
        } catch {
            // Fall through to local
        }
    }

    // Local fallback
    const rooms = getLocalRooms();
    const room = rooms[roomId];
    if (!room) return;

    room.players = room.players.filter(p => p.name !== playerName);

    if (room.players.length === 0) {
        delete rooms[roomId];
        saveLocalRooms(rooms);
    } else {
        room.updated_at = new Date().toISOString();
        saveLocalRoom(room);
    }
}

/**
 * Start the game
 */
export async function startTDGame(roomId: string): Promise<void> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            await supabase
                .from('truth_dare_rooms')
                .update({
                    status: 'playing',
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roomId);
            return;
        } catch {
            // Fall through to local
        }
    }

    // Local fallback
    const room = getLocalRoom(roomId);
    if (room) {
        room.status = 'playing';
        room.updated_at = new Date().toISOString();
        saveLocalRoom(room);
    }
}

/**
 * Spin the bottle
 */
export async function spinTDBottle(
    roomId: string,
    spinRotation: number,
    askerIndex: number,
    answererIndex: number
): Promise<void> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            await supabase
                .from('truth_dare_rooms')
                .update({
                    spin_rotation: spinRotation,
                    current_asker_index: askerIndex,
                    current_answerer_index: answererIndex,
                    current_question: null,
                    current_question_type: null,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roomId);
            return;
        } catch {
            // Fall through to local
        }
    }

    // Local fallback
    const room = getLocalRoom(roomId);
    if (room) {
        room.spin_rotation = spinRotation;
        room.current_asker_index = askerIndex;
        room.current_answerer_index = answererIndex;
        room.current_question = null;
        room.current_question_type = null;
        room.updated_at = new Date().toISOString();
        saveLocalRoom(room);
    }
}

/**
 * Set current question
 */
export async function setTDQuestion(
    roomId: string,
    question: string,
    type: 'truth' | 'dare'
): Promise<void> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            await supabase
                .from('truth_dare_rooms')
                .update({
                    current_question: question,
                    current_question_type: type,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roomId);
            return;
        } catch {
            // Fall through to local
        }
    }

    // Local fallback
    const room = getLocalRoom(roomId);
    if (room) {
        room.current_question = question;
        room.current_question_type = type;
        room.updated_at = new Date().toISOString();
        saveLocalRoom(room);
    }
}

/**
 * Subscribe to room updates
 */
export function subscribeTDRoom(
    roomId: string,
    callback: (room: TruthDareRoom) => void
): () => void {
    // Register callback for BroadcastChannel
    roomCallbacks.set(roomId, callback);
    getBroadcastChannel();

    // Also subscribe to Supabase if available
    checkSupabaseAvailable().then(useSupabase => {
        if (useSupabase) {
            const channel = supabase
                .channel(`td-room-${roomId}`)
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'truth_dare_rooms',
                        filter: `id=eq.${roomId}`,
                    },
                    (payload) => {
                        if (payload.new && 'id' in payload.new) {
                            callback(payload.new as TruthDareRoom);
                        }
                    }
                )
                .subscribe();

            // Store channel for cleanup
            (window as any).__tdChannel = channel;
        }
    });

    // Poll local storage for updates (fallback)
    const pollInterval = setInterval(() => {
        const room = getLocalRoom(roomId);
        if (room) {
            callback(room);
        }
    }, 2000);

    return () => {
        roomCallbacks.delete(roomId);
        clearInterval(pollInterval);

        // Cleanup Supabase channel
        const channel = (window as any).__tdChannel;
        if (channel) {
            supabase.removeChannel(channel);
        }
    };
}

/**
 * Get room by ID
 */
export async function getTDRoom(roomId: string): Promise<TruthDareRoom | null> {
    const useSupabase = await checkSupabaseAvailable();

    if (useSupabase) {
        try {
            const { data } = await supabase
                .from('truth_dare_rooms')
                .select()
                .eq('id', roomId)
                .single();

            if (data) return data;
        } catch {
            // Fall through to local
        }
    }

    return getLocalRoom(roomId);
}
