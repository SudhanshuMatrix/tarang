import { handleCors, sendJson, parseBody } from '../_utils.js';
import { loginParticipantAccount } from '../_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const { identifier, password } = await parseBody(req);
    if (!identifier || !password) {
      return sendJson(res, 400, {
        success: false,
        error: 'Please enter Roll Number / Email and Password'
      });
    }

    const participant = await loginParticipantAccount(identifier, password);

    return sendJson(res, 200, {
      success: true,
      message: 'Login successful',
      participant
    });
  } catch (err) {
    const statusCode = err.status || 400;
    return sendJson(res, statusCode, {
      success: false,
      error: err.message || 'Login failed'
    });
  }
}
