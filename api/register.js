import { handleCors, sendJson, parseBody } from './_utils.js';
import { addRegistration, getSiteSettings } from './_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const settings = await getSiteSettings();
    if (settings.maintenanceMode) {
      return sendJson(res, 503, {
        success: false,
        error: 'Portal is currently undergoing scheduled maintenance. Registrations are temporarily paused.'
      });
    }
    if (!settings.eventRegistration) {
      return sendJson(res, 403, {
        success: false,
        error: 'Tournament event registrations are currently closed by the organizers.'
      });
    }

    const payload = await parseBody(req);
    if (!payload.name || !payload.sportTitle) {
      return sendJson(res, 400, {
        success: false,
        error: 'Participant name and sport title are required'
      });
    }

    const registration = await addRegistration(payload);

    return sendJson(res, 201, {
      success: true,
      message: 'Registration recorded successfully',
      registration
    });
  } catch (err) {
    console.error('Registration error:', err);
    if (err.code === 'DUPLICATE_REGISTRATION' || err.status === 409) {
      return sendJson(res, 409, {
        success: false,
        duplicate: true,
        error: err.message
      });
    }
    return sendJson(res, 500, {
      success: false,
      error: err.message || 'Failed to record registration'
    });
  }
}
