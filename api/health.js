import { handleCors, sendJson } from './_utils.js';
import { checkDatabaseHealth } from './_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const health = await checkDatabaseHealth();

  return sendJson(res, 200, {
    status: 'online',
    festival: 'TARANG 4.0',
    institution: 'Government Engineering College, Vaishali',
    ...health,
    time: new Date().toISOString()
  });
}
