import { handleCors, sendJson } from './_utils.js';
import { isSupabaseConfigured } from './_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  return sendJson(res, 200, {
    status: 'online',
    festival: 'TARANG 4.0',
    institution: 'Government Engineering College, Vaishali',
    storage: isSupabaseConfigured ? 'Supabase PostgreSQL Cloud' : 'Local JSON fallback',
    time: new Date().toISOString()
  });
}
