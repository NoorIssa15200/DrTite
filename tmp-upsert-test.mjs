import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Supabase URL:', url ? 'present' : 'missing');
console.log('Service role key:', key ? 'present' : 'missing');

if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(url, key);

async function run() {
  try {
    const payload = {
      id: '00000000-0000-0000-0000-000000000000',
      email: 'debug.upsert@example.com',
      name: 'Debug Upsert',
      role: 'student'
    };
    console.log('Upserting payload:', payload);
    const { data, error } = await supabase.from('profiles').upsert(payload).select();
    console.log('RESULT DATA:', data);
    console.log('RESULT ERROR:', error);
  } catch (e) {
    console.error('EXCEPTION:', e);
  }
}

run();
