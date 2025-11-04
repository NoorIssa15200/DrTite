import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

// Enhanced diagnostics for missing env configuration
if (!supabaseUrl || !supabaseAnonKey) {
  const missing = [
    !supabaseUrl ? 'VITE_SUPABASE_URL' : null,
    !supabaseAnonKey ? 'VITE_SUPABASE_PUBLISHABLE_KEY' : null,
  ].filter(Boolean).join(', ');
  console.error(`Supabase configuration incomplete. Missing: ${missing}. ` +
    `Check your .env and vite env loading. Mode: ${import.meta.env.MODE}`);
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
