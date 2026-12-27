import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
 * Used for signing in only. All choir data goes through the API (lib/api/http.ts); the
 * database refuses direct reads. The anon key is meant to be public.
 */

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.");
    client = createClient(url, key);
  }
  return client;
}
