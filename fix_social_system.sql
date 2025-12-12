-- ============================================================================
-- FIX SOCIAL SYSTEM (FRIENDS & MESSAGES) - FINAL VERSION
-- ============================================================================
-- Run this script in the Supabase SQL Editor.
-- It ensures all necessary tables for the social system exist and are configured correctly.
-- ============================================================================

-- 1. MESSAGES TABLE (Direct Messages)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    read BOOLEAN DEFAULT FALSE,
    type TEXT DEFAULT 'text',
    game_type TEXT,
    room_code TEXT
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_messages_participants ON public.messages(sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_unread ON public.messages(receiver_id, read);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policies (Allow all for now to prevent permission issues)
DROP POLICY IF EXISTS "Public access messages" ON public.messages;
CREATE POLICY "Public access messages" ON public.messages FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime
ALTER TABLE public.messages REPLICA IDENTITY FULL;

-- 2. FRIENDSHIPS TABLE
CREATE TABLE IF NOT EXISTS public.friendships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user1_id TEXT NOT NULL,
    user2_id TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'blocked'
    created_at TIMESTAMPTZ DEFAULT now(),
    accepted_at TIMESTAMPTZ,
    UNIQUE(user1_id, user2_id)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_friendships_users ON public.friendships(user1_id, user2_id);

-- Enable RLS
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Public access friendships" ON public.friendships;
CREATE POLICY "Public access friendships" ON public.friendships FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime
ALTER TABLE public.friendships REPLICA IDENTITY FULL;

-- 3. USERS TABLE (For searching friends)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT UNIQUE NOT NULL,
    friend_code TEXT UNIQUE NOT NULL,
    username TEXT NOT NULL,
    avatar TEXT DEFAULT '👤',
    created_at TIMESTAMPTZ DEFAULT now(),
    last_seen TIMESTAMPTZ DEFAULT now(),
    is_online BOOLEAN DEFAULT false
);

-- Index
CREATE INDEX IF NOT EXISTS idx_users_friend_code ON public.users(friend_code);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Public access users" ON public.users;
CREATE POLICY "Public access users" ON public.users FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime
ALTER TABLE public.users REPLICA IDENTITY FULL;


-- 4. PUBLICATION SETUP (For Realtime)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.messages';
        EXCEPTION WHEN OTHERS THEN NULL; END;
        
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.friendships';
        EXCEPTION WHEN OTHERS THEN NULL; END;
        
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.users';
        EXCEPTION WHEN OTHERS THEN NULL; END;
    END IF;
END $$;

-- 5. FUNCTION TO UPDATE LAST SEEN
CREATE OR REPLACE FUNCTION update_last_seen(p_user_id TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.users 
    SET last_seen = now(), is_online = true
    WHERE user_id = p_user_id;
    
    IF NOT FOUND THEN
        -- Optional: Auto-create user if missing (helpful for stability)
        INSERT INTO public.users (user_id, friend_code, username)
        VALUES (p_user_id, substring(md5(random()::text) from 1 for 8), 'User');
    END IF;
END;
$$;
