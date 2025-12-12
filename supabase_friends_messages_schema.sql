-- ============================================================================
-- Supabase Complete Schema for Friends & Messaging System
-- ============================================================================
-- 
-- Run this in Supabase SQL Editor to create all required tables
--
-- ============================================================================

-- ============================================================================
-- USERS TABLE - Stores user profiles
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL UNIQUE,
    friend_code TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL DEFAULT 'لاعب جديد',
    avatar TEXT NOT NULL DEFAULT '👤',
    is_online BOOLEAN DEFAULT FALSE,
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    total_games INTEGER DEFAULT 0,
    total_wins INTEGER DEFAULT 0,
    total_coins INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_user_id ON public.users(user_id);
CREATE INDEX IF NOT EXISTS idx_users_friend_code ON public.users(friend_code);

-- RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Anyone can insert users" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update users" ON public.users FOR UPDATE USING (true) WITH CHECK (true);

-- ============================================================================
-- FRIENDSHIPS TABLE - Stores friend relationships
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.friendships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user1_id TEXT NOT NULL,
    user2_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'rejected'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    
    CONSTRAINT valid_status CHECK (status IN ('pending', 'accepted', 'rejected'))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_friendships_user1 ON public.friendships(user1_id);
CREATE INDEX IF NOT EXISTS idx_friendships_user2 ON public.friendships(user2_id);
CREATE INDEX IF NOT EXISTS idx_friendships_status ON public.friendships(status);

-- RLS
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view friendships" ON public.friendships FOR SELECT USING (true);
CREATE POLICY "Anyone can create friendships" ON public.friendships FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update friendships" ON public.friendships FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete friendships" ON public.friendships FOR DELETE USING (true);

-- ============================================================================
-- MESSAGES TABLE - Stores chat messages
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    read BOOLEAN DEFAULT FALSE,
    type TEXT DEFAULT 'text', -- 'text', 'emoji', 'game-invite'
    game_type TEXT,
    room_code TEXT
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON public.messages(created_at);

-- RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view messages" ON public.messages FOR SELECT USING (true);
CREATE POLICY "Anyone can send messages" ON public.messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update messages" ON public.messages FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete messages" ON public.messages FOR DELETE USING (true);

-- ============================================================================
-- ENABLE REALTIME for all tables
-- ============================================================================

ALTER TABLE public.users REPLICA IDENTITY FULL;
ALTER TABLE public.friendships REPLICA IDENTITY FULL;
ALTER TABLE public.messages REPLICA IDENTITY FULL;

-- Add tables to realtime publication
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.users';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'users table may already be in publication';
        END;
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.friendships';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'friendships table may already be in publication';
        END;
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.messages';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'messages table may already be in publication';
        END;
    END IF;
END $$;

-- ============================================================================
-- SUCCESS! Now you can use the Friends & Messaging system online.
-- ============================================================================
