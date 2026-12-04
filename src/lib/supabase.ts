import { createClient, SupabaseClient } from '@supabase/supabase-js';

function sanitizeSupabaseUrl(raw: string | undefined): string {
  if (!raw) return '';
  let cleaned = raw.trim();
  // Strip accidental /rest/v1 or /auth/v1 suffixes if pasted from API docs
  cleaned = cleaned.replace(/\/rest\/v1\/?$/i, '');
  cleaned = cleaned.replace(/\/auth\/v1\/?$/i, '');
  cleaned = cleaned.replace(/\/+$/, '');
  return cleaned;
}

const supabaseUrl = sanitizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL as string | undefined
);
const supabaseAnonKey = (
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || ''
).trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 20
);

export const supabaseConfigReason: string | null = isSupabaseConfigured
  ? null
  : !supabaseUrl && !supabaseAnonKey
  ? 'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not set.'
  : !supabaseUrl.startsWith('http')
  ? 'VITE_SUPABASE_URL must start with https:// (e.g. https://your-project.supabase.co).'
  : 'VITE_SUPABASE_ANON_KEY is missing or invalid.';

// Public browser client using ONLY the anon key — service role key is never used in frontend code
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
