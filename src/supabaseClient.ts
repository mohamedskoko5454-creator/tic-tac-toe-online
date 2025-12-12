/**
 * Supabase Client Configuration
 * 
 * This file creates and exports a single Supabase client instance
 * that is used throughout the application for database operations.
 * 
 * The URL and anon key are hardcoded here as specified in the requirements.
 * In a production app, you might use environment variables instead.
 */

import { createClient } from '@supabase/supabase-js';

// Supabase project URL - this is your project's unique URL
const SUPABASE_URL = 'https://qcupkqxqoaiwjvmkwtzf.supabase.co';

// Supabase anon (public) key - safe to use in client-side code
// This key only allows operations permitted by Row Level Security policies
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjdXBrcXhxb2Fpd2p2bWt3dHpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxMTA0NjQsImV4cCI6MjA4MDY4NjQ2NH0.0aCIUXRpIActPa5Hz7Cc1UcAokrUMIJnb-80EahLgvo';

// Create and export the Supabase client
// This client handles all communication with your Supabase backend
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
