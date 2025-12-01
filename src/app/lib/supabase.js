import { createClient } from '@supabase/supabase-js'

// ✅ Lazy initialization pour éviter les erreurs lors du build
let supabaseInstance = null;

export function getSupabase() {
  if (!supabaseInstance) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase URL and Key are required. Check your environment variables.');
    }
    
    supabaseInstance = createClient(supabaseUrl, supabaseKey);
  }
  return supabaseInstance;
}

// ✅ Backward compatibility: export as getter
export const supabase = new Proxy({}, {
  get(_, prop) {
    return getSupabase()[prop];
  }
});