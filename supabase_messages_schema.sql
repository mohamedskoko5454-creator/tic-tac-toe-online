-- Create messages table for real-time chat
CREATE TABLE IF NOT EXISTS messages (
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

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_messages_sender_receiver ON messages(sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(created_at);

-- RLS Policies
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read/write messages (since auth is custom/loose)
-- matched by sender_id or receiver_id ideally, but for simplicity assuming 'anon' role can do all if we stick to loose auth
CREATE POLICY "Allow public access to messages" ON messages FOR ALL USING (true) WITH CHECK (true);
