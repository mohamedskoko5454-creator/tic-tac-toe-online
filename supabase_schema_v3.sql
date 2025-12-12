-- ============================================================================
-- Supabase Schema V3 - Games Hub Tables
-- ============================================================================
-- 
-- This SQL file adds tables for party games:
-- 1. Truth or Dare Rooms (truth_dare_rooms)
-- 2. Spy Game Rooms (spy_game_rooms) - Future
--
-- ============================================================================

-- ============================================================================
-- TRUTH OR DARE ROOMS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.truth_dare_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Room code for joining
    code TEXT NOT NULL UNIQUE,
    
    -- Host information
    host_name TEXT NOT NULL,
    
    -- Players array (JSONB for flexibility)
    players JSONB NOT NULL DEFAULT '[]',
    
    -- Game settings
    category TEXT NOT NULL DEFAULT 'all',
    
    -- Game status: 'waiting', 'playing', 'finished'
    status TEXT NOT NULL DEFAULT 'waiting',
    
    -- Current game state
    current_asker_index INTEGER,
    current_answerer_index INTEGER,
    current_question TEXT,
    current_question_type TEXT,
    spin_rotation DECIMAL NOT NULL DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_td_category CHECK (
        category IN ('mild', 'medium', 'spicy', 'all')
    ),
    CONSTRAINT valid_td_status CHECK (
        status IN ('waiting', 'playing', 'finished')
    ),
    CONSTRAINT valid_td_question_type CHECK (
        current_question_type IS NULL OR current_question_type IN ('truth', 'dare')
    )
);

-- Index for finding rooms by code
CREATE INDEX IF NOT EXISTS idx_td_rooms_code ON public.truth_dare_rooms(code);

-- ============================================================================
-- ENABLE RLS
-- ============================================================================

ALTER TABLE public.truth_dare_rooms ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

CREATE POLICY "Anyone can view truth dare rooms"
ON public.truth_dare_rooms
FOR SELECT
TO anon
USING (true);

CREATE POLICY "Anyone can create truth dare rooms"
ON public.truth_dare_rooms
FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Anyone can update truth dare rooms"
ON public.truth_dare_rooms
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

CREATE POLICY "Anyone can delete truth dare rooms"
ON public.truth_dare_rooms
FOR DELETE
TO anon
USING (true);

-- ============================================================================
-- ENABLE REALTIME
-- ============================================================================

ALTER TABLE public.truth_dare_rooms REPLICA IDENTITY FULL;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables 
            WHERE pubname = 'supabase_realtime' AND tablename = 'truth_dare_rooms'
        ) THEN
            EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.truth_dare_rooms';
        END IF;
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Note: Table may already be in the publication.';
END $$;

-- ============================================================================
-- AUTO-CLEANUP OLD ROOMS
-- ============================================================================
-- Delete rooms older than 24 hours

CREATE OR REPLACE FUNCTION cleanup_old_td_rooms()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM public.truth_dare_rooms
    WHERE created_at < NOW() - INTERVAL '24 hours';
END;
$$;

-- ============================================================================
-- SUCCESS!
-- ============================================================================
-- Run this SQL file in Supabase SQL Editor to add party game tables.
-- ============================================================================
