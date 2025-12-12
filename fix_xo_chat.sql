-- ============================================================================
-- Fix XO Chat Schema
-- ============================================================================
-- Run this script in the Supabase SQL Editor to ensure the chat system works.
-- ============================================================================

-- 1. Ensure rooms table exists (it should, but just in case)
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    player_x_name TEXT,
    player_o_name TEXT,
    board TEXT DEFAULT '.........',
    current_turn TEXT DEFAULT 'X',
    status TEXT DEFAULT 'waiting',
    winner TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create chat_messages table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    sender_name TEXT NOT NULL,
    sender_role TEXT NOT NULL,
    message TEXT NOT NULL,
    message_type TEXT NOT NULL DEFAULT 'text',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON public.chat_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON public.chat_messages(created_at);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS policies (Allow everyone to read/write for now)
DROP POLICY IF EXISTS "Anyone can view messages" ON public.chat_messages;
CREATE POLICY "Anyone can view messages" ON public.chat_messages FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can send messages" ON public.chat_messages;
CREATE POLICY "Anyone can send messages" ON public.chat_messages FOR INSERT WITH CHECK (true);

-- 6. Enable Realtime for chat_messages
ALTER TABLE public.chat_messages REPLICA IDENTITY FULL;

-- 7. Add to publication
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages';
        EXCEPTION WHEN OTHERS THEN
            -- Table might already be in publication, ignore
        END;
    END IF;
END $$;
