import { createClient } from "@supabase/supabase-js";

// Both values are meant to be public. What protects each person's data is row level security (supabase/setup.sql).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** null until Supabase is set up. The app then works without accounts, saving to this browser only. */
export const supabase = url && key ? createClient(url, key) : null;
