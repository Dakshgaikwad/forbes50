import { createClient } from "@supabase/supabase-js";

// Uses the environment variables from the user prompt for the real Forbes50 authentication.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://hzupvzvrncsotultnwgj.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_UaF5TmzMfnqh71HRvTJ-Ng_FzLOuuLK";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
