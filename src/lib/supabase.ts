
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nhtereiqxgjecpnitlgo.supabase.co";
const supabaseAnonKey = "sb_publishable_Mp2Grsgm5HWJ4tWzCbdLCA_ScLpLJuk";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
