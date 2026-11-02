import { handleCors, sendJson } from '../_utils.js';
import { deleteRegistration } from '../_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'DELETE') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    // Vercel populates dynamic parameters in req.query.id
    let regId = req.query?.id;

    if (!regId) {
      const urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
      const parts = urlObj.pathname.split('/').filter(Boolean);
      regId = parts[parts.length - 1];
    }

    if (!regId) {
      return sendJson(res, 400, { success: false, error: 'Registration ID is required' });
    }

    const deleted = await deleteRegistration(regId);
    if (!deleted) {
      return sendJson(res, 404, { success: false, error: 'Registration not found' });
    }

    return sendJson(res, 200, {
      success: true,
      message: `Registration ${regId} successfully deleted`
    });
  } catch (err) {
    console.error('Delete registration error:', err);
    return sendJson(res, 500, {
      success: false,
      error: err.message || 'Failed to delete registration'
    });
  }
}
