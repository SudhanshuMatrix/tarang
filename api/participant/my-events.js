import { handleCors, sendJson } from '../_utils.js';
import { getParticipantEvents } from '../_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
    const rollNo = urlObj.searchParams.get('rollNo') || req.query?.rollNo;
    const email = urlObj.searchParams.get('email') || req.query?.email;

    if (!rollNo && !email) {
      return sendJson(res, 400, {
        success: false,
        error: 'Roll number or email parameter is required'
      });
    }

    const events = await getParticipantEvents(rollNo, email);

    return sendJson(res, 200, {
      success: true,
      count: events.length,
      events
    });
  } catch (err) {
    console.error('Participant events error:', err);
    return sendJson(res, 500, {
      success: false,
      error: err.message || 'Failed to retrieve participant events'
    });
  }
}
