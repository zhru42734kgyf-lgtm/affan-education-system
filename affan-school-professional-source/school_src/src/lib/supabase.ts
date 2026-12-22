import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
export const supabaseReady = Boolean(
  url && key && !url.includes("YOUR-PROJECT") && !key.includes("YOUR-ANON-KEY"),
);
export const supabase = supabaseReady
  ? createClient<Database>(url!, key!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;
