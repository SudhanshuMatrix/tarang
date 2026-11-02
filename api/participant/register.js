import { handleCors, sendJson, parseBody } from '../_utils.js';
import { createParticipantAccount } from '../_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const payload = await parseBody(req);
    const { name, rollNo, password } = payload;

    if (!name || !rollNo || !password) {
      return sendJson(res, 400, {
        success: false,
        error: 'Name, College Roll Number, and Password are required'
      });
    }

    const participant = await createParticipantAccount(payload);

    return sendJson(res, 201, {
      success: true,
      message: 'Participant account registered successfully',
      participant
    });
  } catch (err) {
    const statusCode = err.status || 400;
    return sendJson(res, statusCode, {
      success: false,
      error: err.message || 'Registration failed'
    });
  }
}
