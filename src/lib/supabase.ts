import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://ewlzfhdwjptyeofihufo.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_adzqbZeJ8k-V_0tjpq9ZwA_IwDNk0i5';

export const supabase = createClient(supabaseUrl, supabaseKey);
