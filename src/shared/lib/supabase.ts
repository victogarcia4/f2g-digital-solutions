import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Only initialise the real client when valid credentials exist.
// This prevents a fatal crash when .env.local is not yet configured.
let supabase: SupabaseClient

if (
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  supabaseUrl !== 'your_supabase_url' &&
  supabaseAnonKey !== 'placeholder-anon-key'
) {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
} else {
  // Stub client — all operations will be gracefully skipped in actions.ts
  supabase = {
    from: () => ({
      select: () => ({ data: null, error: new Error('Supabase not configured') }),
      insert: () => ({ data: null, error: new Error('Supabase not configured') }),
      update: () => ({ eq: () => ({ data: null, error: new Error('Supabase not configured') }) }),
      delete: () => ({ eq: () => ({ data: null, error: new Error('Supabase not configured') }) }),
      order: () => ({ data: null, error: new Error('Supabase not configured') }),
    }),
  } as unknown as SupabaseClient
}

export { supabase }
