-- =====================================================
-- SUPABASE SCHEMA FOR ONLINE MULTIPLAYER GAMES
-- Saadoun Hub - Complete Schema for Real-time Gaming
-- =====================================================
-- STEP 1: DROP ALL EXISTING TABLES FIRST (Clean Start)
-- =====================================================

DROP TABLE IF EXISTS friendships CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS game_invites CASCADE;
DROP TABLE IF EXISTS leaderboard CASCADE;
DROP TABLE IF EXISTS checkers_rooms CASCADE;
DROP TABLE IF EXISTS connect4_rooms CASCADE;
DROP TABLE IF EXISTS chess_rooms CASCADE;
DROP TABLE IF EXISTS uno_rooms CASCADE;
DROP TABLE IF EXISTS domino_rooms CASCADE;
DROP TABLE IF EXISTS game_moves CASCADE;
DROP TABLE IF EXISTS game_rooms CASCADE;
DROP TABLE IF EXISTS messages CASCADE;

-- =====================================================
-- STEP 2: CREATE ALL TABLES
-- =====================================================

-- =====================================================
-- 1. MESSAGES TABLE (for chat)
-- =====================================================

CREATE TABLE messages (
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

CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_timestamp ON messages(created_at DESC);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access messages" ON messages FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 2. USERS TABLE (for profiles)
-- =====================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT UNIQUE NOT NULL,
    friend_code TEXT UNIQUE NOT NULL,
    username TEXT NOT NULL,
    avatar TEXT DEFAULT '👤',
    created_at TIMESTAMPTZ DEFAULT now(),
    last_seen TIMESTAMPTZ DEFAULT now(),
    is_online BOOLEAN DEFAULT false,
    total_games INTEGER DEFAULT 0,
    total_wins INTEGER DEFAULT 0,
    total_coins INTEGER DEFAULT 100
);

CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_users_friend_code ON users(friend_code);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access users" ON users FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 3. FRIENDSHIPS TABLE
-- =====================================================

CREATE TABLE friendships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user1_id TEXT NOT NULL,
    user2_id TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now(),
    accepted_at TIMESTAMPTZ,
    UNIQUE(user1_id, user2_id)
);

CREATE INDEX idx_friendships_user1 ON friendships(user1_id);
CREATE INDEX idx_friendships_user2 ON friendships(user2_id);
CREATE INDEX idx_friendships_status ON friendships(status);

ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access friendships" ON friendships FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 4. GAME ROOMS TABLE (for multiplayer games)
-- =====================================================

CREATE TABLE game_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_code TEXT UNIQUE NOT NULL,
    game_type TEXT NOT NULL,
    
    player1_id TEXT NOT NULL,
    player1_name TEXT NOT NULL,
    player2_id TEXT,
    player2_name TEXT,
    
    status TEXT DEFAULT 'waiting',
    current_turn TEXT,
    winner_id TEXT,
    
    game_state JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    started_at TIMESTAMPTZ,
    finished_at TIMESTAMPTZ
);

CREATE INDEX idx_game_rooms_code ON game_rooms(room_code);
CREATE INDEX idx_game_rooms_status ON game_rooms(status);
CREATE INDEX idx_game_rooms_type ON game_rooms(game_type);

ALTER TABLE game_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access game_rooms" ON game_rooms FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 5. DOMINO ROOMS TABLE
-- =====================================================

CREATE TABLE domino_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_code TEXT UNIQUE NOT NULL,
    
    player1_id TEXT NOT NULL,
    player1_name TEXT NOT NULL,
    player1_hand JSONB DEFAULT '[]',
    
    player2_id TEXT,
    player2_name TEXT,
    player2_hand JSONB DEFAULT '[]',
    
    status TEXT DEFAULT 'waiting',
    current_turn TEXT,
    board_pieces JSONB DEFAULT '[]',
    boneyard JSONB DEFAULT '[]',
    left_end INTEGER,
    right_end INTEGER,
    
    winner_id TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_domino_rooms_code ON domino_rooms(room_code);
CREATE INDEX idx_domino_rooms_status ON domino_rooms(status);

ALTER TABLE domino_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access domino_rooms" ON domino_rooms FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 6. LEADERBOARD TABLE
-- =====================================================

CREATE TABLE leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id TEXT UNIQUE NOT NULL,
    player_name TEXT NOT NULL,
    avatar TEXT DEFAULT '👤',
    
    total_wins INTEGER DEFAULT 0,
    total_losses INTEGER DEFAULT 0,
    total_games INTEGER DEFAULT 0,
    
    coins INTEGER DEFAULT 0,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_leaderboard_player ON leaderboard(player_id);
CREATE INDEX idx_leaderboard_wins ON leaderboard(total_wins DESC);

ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access leaderboard" ON leaderboard FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 7. GAME INVITES TABLE
-- =====================================================

CREATE TABLE game_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_player_id TEXT NOT NULL,
    from_player_name TEXT NOT NULL,
    to_player_id TEXT NOT NULL,
    game_type TEXT NOT NULL,
    room_code TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now(),
    expires_at TIMESTAMPTZ DEFAULT (now() + interval '5 minutes')
);

CREATE INDEX idx_game_invites_to ON game_invites(to_player_id);
CREATE INDEX idx_game_invites_status ON game_invites(status);

ALTER TABLE game_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access game_invites" ON game_invites FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- HELPER FUNCTION FOR TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_game_rooms_updated_at
    BEFORE UPDATE ON game_rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_domino_rooms_updated_at
    BEFORE UPDATE ON domino_rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_leaderboard_updated_at
    BEFORE UPDATE ON leaderboard
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- DONE! All tables created successfully
-- =====================================================
