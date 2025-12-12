/**
 * Spy Game Online Room Service
 * 
 * Handles real-time multiplayer spy game rooms
 */

import { supabase } from '../supabaseClient';

export interface SpyPlayer {
    id: string;
    name: string;
    avatar: string;
    isSpy: boolean;
    hasVoted: boolean;
    votedFor?: string;
}

export interface SpyRoom {
    id: string;
    host_id: string;
    host_name: string;
    players: SpyPlayer[];
    location: string | null;
    spy_id: string | null;
    phase: 'lobby' | 'playing' | 'voting' | 'reveal' | 'finished';
    votes: Record<string, string>;
    timer_end: string | null;
    round_time: number;
    status: 'waiting' | 'playing' | 'finished';
    created_at: string;
    updated_at: string;
}

// Locations for the spy game
const SPY_LOCATIONS = [
    { name: 'المطار', emoji: '✈️' },
    { name: 'المستشفى', emoji: '🏥' },
    { name: 'المدرسة', emoji: '🏫' },
    { name: 'المطعم', emoji: '🍽️' },
    { name: 'السينما', emoji: '🎬' },
    { name: 'الشاطئ', emoji: '🏖️' },
    { name: 'الفندق', emoji: '🏨' },
    { name: 'البنك', emoji: '🏦' },
    { name: 'الملعب', emoji: '🏟️' },
    { name: 'المكتبة', emoji: '📚' },
    { name: 'السوبرماركت', emoji: '🛒' },
    { name: 'حديقة الحيوان', emoji: '🦁' },
    { name: 'محطة القطار', emoji: '🚂' },
    { name: 'السفينة', emoji: '🚢' },
    { name: 'المتحف', emoji: '🏛️' },
    { name: 'الجامعة', emoji: '🎓' },
    { name: 'المسجد', emoji: '🕌' },
    { name: 'الحديقة', emoji: '🌳' },
    { name: 'صالون الحلاقة', emoji: '💈' },
    { name: 'المخبز', emoji: '🥖' },
];

/**
 * Generate a random room code
 */
export const generateRoomCode = (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

/**
 * Create a new spy room
 */
export const createSpyRoom = async (
    hostId: string,
    hostName: string,
    avatar: string
): Promise<{ room: SpyRoom | null; error: string | null }> => {
    try {
        const roomId = generateRoomCode();

        const hostPlayer: SpyPlayer = {
            id: hostId,
            name: hostName,
            avatar: avatar || '👤',
            isSpy: false,
            hasVoted: false,
        };

        const { data, error } = await supabase
            .from('spy_rooms')
            .insert({
                id: roomId,
                host_id: hostId,
                host_name: hostName,
                players: [hostPlayer],
                phase: 'lobby',
                round_time: 300,
                status: 'waiting',
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating spy room:', error);
            return { room: null, error: 'فشل في إنشاء الغرفة' };
        }

        return { room: data as SpyRoom, error: null };
    } catch (err) {
        console.error('Exception creating spy room:', err);
        return { room: null, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Join an existing spy room
 */
export const joinSpyRoom = async (
    roomId: string,
    playerId: string,
    playerName: string,
    avatar: string
): Promise<{ room: SpyRoom | null; error: string | null }> => {
    try {
        // First, get the room
        const { data: room, error: fetchError } = await supabase
            .from('spy_rooms')
            .select('*')
            .eq('id', roomId.toUpperCase())
            .single();

        if (fetchError || !room) {
            return { room: null, error: 'الغرفة غير موجودة' };
        }

        if (room.phase !== 'lobby') {
            return { room: null, error: 'اللعبة بدأت بالفعل' };
        }

        const players = room.players as SpyPlayer[];

        // Check if player already in room
        if (players.some(p => p.id === playerId)) {
            return { room: room as SpyRoom, error: null };
        }

        if (players.length >= 12) {
            return { room: null, error: 'الغرفة ممتلئة' };
        }

        const newPlayer: SpyPlayer = {
            id: playerId,
            name: playerName,
            avatar: avatar || '👤',
            isSpy: false,
            hasVoted: false,
        };

        const { data: updatedRoom, error: updateError } = await supabase
            .from('spy_rooms')
            .update({ players: [...players, newPlayer] })
            .eq('id', roomId.toUpperCase())
            .select()
            .single();

        if (updateError) {
            return { room: null, error: 'فشل في الانضمام للغرفة' };
        }

        return { room: updatedRoom as SpyRoom, error: null };
    } catch (err) {
        console.error('Exception joining spy room:', err);
        return { room: null, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Start the game
 */
export const startSpyGame = async (
    roomId: string,
    hostId: string
): Promise<{ success: boolean; error: string | null }> => {
    try {
        const { data: room, error: fetchError } = await supabase
            .from('spy_rooms')
            .select('*')
            .eq('id', roomId)
            .single();

        if (fetchError || !room) {
            return { success: false, error: 'الغرفة غير موجودة' };
        }

        if (room.host_id !== hostId) {
            return { success: false, error: 'المضيف فقط يمكنه بدء اللعبة' };
        }

        const players = room.players as SpyPlayer[];

        if (players.length < 3) {
            return { success: false, error: 'يجب أن يكون هناك 3 لاعبين على الأقل' };
        }

        // Pick random spy
        const spyIndex = Math.floor(Math.random() * players.length);
        const spyId = players[spyIndex].id;

        // Pick random location
        const location = SPY_LOCATIONS[Math.floor(Math.random() * SPY_LOCATIONS.length)];

        // Update players with spy status
        const updatedPlayers = players.map(p => ({
            ...p,
            isSpy: p.id === spyId,
            hasVoted: false,
            votedFor: undefined,
        }));

        const timerEnd = new Date(Date.now() + room.round_time * 1000).toISOString();

        const { error: updateError } = await supabase
            .from('spy_rooms')
            .update({
                players: updatedPlayers,
                spy_id: spyId,
                location: location.name,
                phase: 'playing',
                timer_end: timerEnd,
                votes: {},
                status: 'playing',
            })
            .eq('id', roomId);

        if (updateError) {
            return { success: false, error: 'فشل في بدء اللعبة' };
        }

        return { success: true, error: null };
    } catch (err) {
        console.error('Exception starting spy game:', err);
        return { success: false, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Start voting phase
 */
export const startVoting = async (roomId: string): Promise<{ success: boolean; error: string | null }> => {
    try {
        const { error } = await supabase
            .from('spy_rooms')
            .update({
                phase: 'voting',
                timer_end: new Date(Date.now() + 60000).toISOString(), // 60 seconds to vote
            })
            .eq('id', roomId);

        if (error) {
            return { success: false, error: 'فشل في بدء التصويت' };
        }

        return { success: true, error: null };
    } catch (err) {
        return { success: false, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Cast a vote
 */
export const castVote = async (
    roomId: string,
    voterId: string,
    targetId: string
): Promise<{ success: boolean; error: string | null }> => {
    try {
        const { data: room, error: fetchError } = await supabase
            .from('spy_rooms')
            .select('*')
            .eq('id', roomId)
            .single();

        if (fetchError || !room) {
            return { success: false, error: 'الغرفة غير موجودة' };
        }

        const players = room.players as SpyPlayer[];
        const votes = (room.votes || {}) as Record<string, string>;

        // Update votes
        votes[voterId] = targetId;

        // Update player hasVoted status
        const updatedPlayers = players.map(p =>
            p.id === voterId ? { ...p, hasVoted: true, votedFor: targetId } : p
        );

        // Check if all players voted
        const allVoted = updatedPlayers.every(p => p.hasVoted);

        const { error: updateError } = await supabase
            .from('spy_rooms')
            .update({
                votes,
                players: updatedPlayers,
                phase: allVoted ? 'reveal' : 'voting',
            })
            .eq('id', roomId);

        if (updateError) {
            return { success: false, error: 'فشل في التصويت' };
        }

        return { success: true, error: null };
    } catch (err) {
        return { success: false, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Spy guesses the location
 */
export const spyGuessLocation = async (
    roomId: string,
    spyId: string,
    guessedLocation: string
): Promise<{ correct: boolean; error: string | null }> => {
    try {
        const { data: room, error: fetchError } = await supabase
            .from('spy_rooms')
            .select('*')
            .eq('id', roomId)
            .single();

        if (fetchError || !room) {
            return { correct: false, error: 'الغرفة غير موجودة' };
        }

        if (room.spy_id !== spyId) {
            return { correct: false, error: 'أنت لست الجاسوس' };
        }

        const correct = guessedLocation === room.location;

        const { error: updateError } = await supabase
            .from('spy_rooms')
            .update({
                phase: 'reveal',
            })
            .eq('id', roomId);

        if (updateError) {
            return { correct: false, error: 'فشل في تقديم التخمين' };
        }

        return { correct, error: null };
    } catch (err) {
        return { correct: false, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Reset room for new round
 */
export const resetSpyRoom = async (roomId: string): Promise<{ success: boolean; error: string | null }> => {
    try {
        const { data: room, error: fetchError } = await supabase
            .from('spy_rooms')
            .select('*')
            .eq('id', roomId)
            .single();

        if (fetchError || !room) {
            return { success: false, error: 'الغرفة غير موجودة' };
        }

        const players = (room.players as SpyPlayer[]).map(p => ({
            ...p,
            isSpy: false,
            hasVoted: false,
            votedFor: undefined,
        }));

        const { error: updateError } = await supabase
            .from('spy_rooms')
            .update({
                players,
                phase: 'lobby',
                location: null,
                spy_id: null,
                votes: {},
                timer_end: null,
                status: 'waiting',
            })
            .eq('id', roomId);

        if (updateError) {
            return { success: false, error: 'فشل في إعادة تعيين الغرفة' };
        }

        return { success: true, error: null };
    } catch (err) {
        return { success: false, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Leave room
 */
export const leaveSpyRoom = async (
    roomId: string,
    playerId: string
): Promise<{ success: boolean; error: string | null }> => {
    try {
        const { data: room, error: fetchError } = await supabase
            .from('spy_rooms')
            .select('*')
            .eq('id', roomId)
            .single();

        if (fetchError || !room) {
            return { success: false, error: 'الغرفة غير موجودة' };
        }

        const players = (room.players as SpyPlayer[]).filter(p => p.id !== playerId);

        if (players.length === 0) {
            // Delete the room if empty
            await supabase.from('spy_rooms').delete().eq('id', roomId);
        } else {
            // Update room with remaining players
            const newHostId = room.host_id === playerId ? players[0].id : room.host_id;

            await supabase
                .from('spy_rooms')
                .update({
                    players,
                    host_id: newHostId,
                    host_name: room.host_id === playerId ? players[0].name : room.host_name,
                })
                .eq('id', roomId);
        }

        return { success: true, error: null };
    } catch (err) {
        return { success: false, error: 'حدث خطأ غير متوقع' };
    }
};

/**
 * Subscribe to room changes
 */
export const subscribeToSpyRoom = (
    roomId: string,
    callback: (room: SpyRoom) => void
) => {
    return supabase
        .channel(`spy_room:${roomId}`)
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'spy_rooms',
                filter: `id=eq.${roomId}`,
            },
            (payload) => {
                if (payload.new) {
                    callback(payload.new as SpyRoom);
                }
            }
        )
        .subscribe();
};

/**
 * Get spy locations
 */
export const getSpyLocations = () => SPY_LOCATIONS;
