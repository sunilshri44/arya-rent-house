import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn("Supabase URL या Key अभी सेट नहीं है।");
}

export const supabase = createClient(
  supabaseUrl || "https://example.supabase.co",
  supabaseKey || "placeholder-key"
);
