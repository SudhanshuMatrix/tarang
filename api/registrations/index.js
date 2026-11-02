import { handleCors, sendJson } from '../_utils.js';
import { getRegistrations } from '../_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
    const query = Object.fromEntries(urlObj.searchParams.entries());

    const list = await getRegistrations({
      sport: query.sport,
      category: query.category,
      department: query.department,
      search: query.search
    });

    return sendJson(res, 200, {
      success: true,
      count: list.length,
      registrations: list
    });
  } catch (err) {
    console.error('Fetch registrations error:', err);
    return sendJson(res, 500, {
      success: false,
      error: err.message || 'Failed to fetch registrations'
    });
  }
}
