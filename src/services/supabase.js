import { createClient } from '@supabase/supabase-js';

// The publishable key is public by design (it ships in the browser bundle);
// row-level security protects the data. Env vars override these defaults.
const DEFAULT_URL = 'https://gxzuueucpkywouzabcma.supabase.co';
const DEFAULT_KEY = 'sb_publishable_xCY7f6EvSCFWcunHt90EwQ_z36HQsxP';

const url = import.meta.env.VITE_SUPABASE_URL || DEFAULT_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_KEY;

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
