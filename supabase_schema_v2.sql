-- ============================================================================
-- Supabase Schema V2 - Additional Tables for New Features
-- ============================================================================
-- 
-- This SQL file adds new tables for:
-- 1. Leaderboard (player_stats) - Global player statistics
-- 2. Chat Messages (chat_messages) - In-game chat
-- 3. Player Profiles (player_profiles) - Theme preferences & avatars
--
-- ============================================================================

-- ============================================================================
-- PLAYER PROFILES TABLE
-- ============================================================================
-- Stores player preferences, chosen themes, and avatars

CREATE TABLE IF NOT EXISTS public.player_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Player name (case-insensitive unique)
    player_name TEXT NOT NULL,
    
    -- Selected theme: 'default', 'dark', 'neon', 'retro', 'cartoon', 'ocean', 'sunset'
    theme TEXT NOT NULL DEFAULT 'cartoon',
    
    -- Avatar emoji or icon
    avatar TEXT NOT NULL DEFAULT '🎮',
    
    -- Statistics
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    draws INTEGER NOT NULL DEFAULT 0,
    games_played INTEGER NOT NULL DEFAULT 0,
    
    -- Win rate (calculated)
    win_rate DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN games_played > 0 
        THEN (wins::DECIMAL / games_played * 100)::DECIMAL(5,2)
        ELSE 0 
        END
    ) STORED,
    
    -- Win streak
    current_streak INTEGER NOT NULL DEFAULT 0,
    best_streak INTEGER NOT NULL DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT unique_player_name UNIQUE (player_name),
    CONSTRAINT valid_theme CHECK (
        theme IN ('default', 'dark', 'neon', 'retro', 'cartoon', 'ocean', 'sunset', 'candy')
    )
);

-- Index for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_player_profiles_win_rate ON public.player_profiles(win_rate DESC);
CREATE INDEX IF NOT EXISTS idx_player_profiles_wins ON public.player_profiles(wins DESC);
CREATE INDEX IF NOT EXISTS idx_player_profiles_name ON public.player_profiles(player_name);

-- ============================================================================
-- CHAT MESSAGES TABLE
-- ============================================================================
-- Stores chat messages for each game room

CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Reference to the room
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    
    -- Sender information
    sender_name TEXT NOT NULL,
    sender_role TEXT NOT NULL, -- 'X', 'O', or 'spectator'
    
    -- Message content
    message TEXT NOT NULL,
    
    -- Message type: 'text', 'emoji', 'reaction'
    message_type TEXT NOT NULL DEFAULT 'text',
    
    -- Timestamp
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_sender_role CHECK (
        sender_role IN ('X', 'O', 'spectator')
    ),
    CONSTRAINT valid_message_type CHECK (
        message_type IN ('text', 'emoji', 'reaction', 'system')
    ),
    CONSTRAINT message_not_empty CHECK (LENGTH(message) > 0),
    CONSTRAINT message_max_length CHECK (LENGTH(message) <= 500)
);

-- Index for fetching messages by room
CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON public.chat_messages(room_id, created_at);

-- ============================================================================
-- ENABLE RLS FOR NEW TABLES
-- ============================================================================

ALTER TABLE public.player_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES FOR PLAYER PROFILES
-- ============================================================================

CREATE POLICY "Anyone can view profiles"
ON public.player_profiles
FOR SELECT
TO anon
USING (true);

CREATE POLICY "Anyone can create profiles"
ON public.player_profiles
FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Anyone can update profiles"
ON public.player_profiles
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

-- ============================================================================
-- RLS POLICIES FOR CHAT MESSAGES
-- ============================================================================

CREATE POLICY "Anyone can view messages"
ON public.chat_messages
FOR SELECT
TO anon
USING (true);

CREATE POLICY "Anyone can send messages"
ON public.chat_messages
FOR INSERT
TO anon
WITH CHECK (true);

-- ============================================================================
-- ENABLE REALTIME FOR NEW TABLES
-- ============================================================================

ALTER TABLE public.player_profiles REPLICA IDENTITY FULL;
ALTER TABLE public.chat_messages REPLICA IDENTITY FULL;

-- Try to add tables to realtime publication
-- Note: If tables are already in publication, this might show an error (which can be ignored)
DO $$
DECLARE
    table_exists BOOLEAN;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        -- Check and add player_profiles
        SELECT EXISTS (
            SELECT 1 FROM pg_publication_tables 
            WHERE pubname = 'supabase_realtime' AND tablename = 'player_profiles'
        ) INTO table_exists;
        
        IF NOT table_exists THEN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.player_profiles';
        END IF;
        
        -- Check and add chat_messages
        SELECT EXISTS (
            SELECT 1 FROM pg_publication_tables 
            WHERE pubname = 'supabase_realtime' AND tablename = 'chat_messages'
        ) INTO table_exists;
        
        IF NOT table_exists THEN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages';
        END IF;
    END IF;
EXCEPTION WHEN OTHERS THEN
    -- Ignore errors if tables are already in publication
    RAISE NOTICE 'Note: Some tables may already be in the publication. This is OK.';
END $$;

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to get or create player profile
CREATE OR REPLACE FUNCTION get_or_create_profile(p_name TEXT)
RETURNS public.player_profiles
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    profile public.player_profiles;
BEGIN
    -- Try to find existing profile
    SELECT * INTO profile FROM public.player_profiles 
    WHERE LOWER(player_name) = LOWER(p_name);
    
    -- If not found, create new one
    IF profile IS NULL THEN
        INSERT INTO public.player_profiles (player_name)
        VALUES (p_name)
        RETURNING * INTO profile;
    END IF;
    
    RETURN profile;
END;
$$;

-- Function to record game result
CREATE OR REPLACE FUNCTION record_game_result(
    p_name TEXT,
    p_result TEXT -- 'win', 'loss', 'draw'
)
RETURNS public.player_profiles
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    profile public.player_profiles;
BEGIN
    -- Get or create profile
    SELECT * INTO profile FROM get_or_create_profile(p_name);
    
    -- Update statistics
    UPDATE public.player_profiles
    SET 
        wins = CASE WHEN p_result = 'win' THEN wins + 1 ELSE wins END,
        losses = CASE WHEN p_result = 'loss' THEN losses + 1 ELSE losses END,
        draws = CASE WHEN p_result = 'draw' THEN draws + 1 ELSE draws END,
        games_played = games_played + 1,
        current_streak = CASE 
            WHEN p_result = 'win' THEN current_streak + 1 
            ELSE 0 
        END,
        best_streak = CASE 
            WHEN p_result = 'win' AND current_streak + 1 > best_streak 
            THEN current_streak + 1 
            ELSE best_streak 
        END,
        updated_at = NOW()
    WHERE id = profile.id
    RETURNING * INTO profile;
    
    RETURN profile;
END;
$$;

-- Function to get leaderboard
CREATE OR REPLACE FUNCTION get_leaderboard(limit_count INTEGER DEFAULT 10)
RETURNS TABLE (
    rank BIGINT,
    player_name TEXT,
    avatar TEXT,
    wins INTEGER,
    losses INTEGER,
    draws INTEGER,
    games_played INTEGER,
    win_rate DECIMAL,
    best_streak INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ROW_NUMBER() OVER (ORDER BY pp.win_rate DESC, pp.wins DESC, pp.games_played DESC) as rank,
        pp.player_name,
        pp.avatar,
        pp.wins,
        pp.losses,
        pp.draws,
        pp.games_played,
        pp.win_rate,
        pp.best_streak
    FROM public.player_profiles pp
    WHERE pp.games_played >= 1
    ORDER BY pp.win_rate DESC, pp.wins DESC, pp.games_played DESC
    LIMIT limit_count;
END;
$$;

-- ============================================================================
-- SUCCESS!
-- ============================================================================
-- Run this SQL file in Supabase SQL Editor to add the new features.
-- ============================================================================
