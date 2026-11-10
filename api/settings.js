/**
 * TARANG 4.0 — /api/settings
 * GET   — Get current platform toggles (maintenanceMode, jerseyPurchase, eventRegistration)
 * POST  — Update platform toggles (admin)
 * PATCH — Update platform toggles (admin)
 */

import { handleCors, sendJson, parseBody } from './_utils.js';
import { getSiteSettings, updateSiteSettings } from './_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method === 'GET') {
    try {
      const settings = await getSiteSettings();
      return sendJson(res, 200, { success: true, settings });
    } catch (err) {
      console.error('getSiteSettings error:', err);
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    try {
      const body = await parseBody(req);
      const patch = {};

      if (typeof body.maintenanceMode === 'boolean') {
        patch.maintenanceMode = body.maintenanceMode;
      }
      if (typeof body.jerseyPurchase === 'boolean') {
        patch.jerseyPurchase = body.jerseyPurchase;
      }
      if (typeof body.eventRegistration === 'boolean') {
        patch.eventRegistration = body.eventRegistration;
      }
      if (body.updatedBy) {
        patch.updatedBy = String(body.updatedBy);
      }

      const updated = await updateSiteSettings(patch);
      return sendJson(res, 200, {
        success: true,
        message: 'Settings updated successfully',
        settings: updated
      });
    } catch (err) {
      console.error('updateSiteSettings error:', err);
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  return sendJson(res, 405, { success: false, error: 'Method not allowed' });
}
