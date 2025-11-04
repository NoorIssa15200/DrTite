import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY'); process.exit(1); }
const supabase = createClient(url, key);

async function run() {
  try {
    // Create a new auth user
    const email = `tmp.user.${Date.now()}@example.com`;
    const password = 'TempP@ss1234!';
    console.log('Creating auth user:', email);
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name: 'Tmp User', role: 'student' } });
    console.log('createErr:', createErr);
    console.log('created:', created);
    if (createErr) return;
    const user = created?.user;
    if (!user) { console.error('No user in response'); return; }

    // Upsert profile for that user id
    const payload = { id: user.id, email: user.email, name: 'Tmp User', role: 'student' };
    console.log('Upserting profile for id:', user.id);
    const { data, error } = await supabase.from('profiles').upsert(payload).select();
    console.log('upsert data:', data);
    console.log('upsert error:', error);
  } catch (e) {
    console.error('EX:', e);
  }
}

run();
