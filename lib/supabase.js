import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function browserClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON);
}
// Server-side public reads (anon key, RLS public-read policies).
export function serverClient() {
  return createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false } });
}
export const RESERVED = ["admin","login","signup","api","auth","dashboard","settings","about","help","support","mylinkspage","www","null","undefined","profile","links","home","index"];
export function validUsername(u) {
  return /^[a-z0-9_]{3,30}$/.test(u) && !RESERVED.includes(u);
}
