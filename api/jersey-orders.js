/**
 * TARANG 4.0 — /api/jersey-orders
 * GET  — list jersey orders (admin-use, filtered)
 * POST — submit a new jersey payment order
 *
 * Screenshot is uploaded separately via /api/upload first,
 * then the resulting URL is passed here in `screenshotUrl`.
 */

import { handleCors, sendJson, parseBody } from './_utils.js';
import { getJerseyOrders, addJerseyOrder, getSiteSettings } from './_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  // ── GET: list all orders (admin) ──
  if (req.method === 'GET') {
    try {
      const urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
      const q = Object.fromEntries(urlObj.searchParams.entries());

      const orders = await getJerseyOrders({
        status: q.status,
        category: q.category,
        department: q.department,
        size: q.size,
        search: q.search,
      });

      return sendJson(res, 200, { success: true, count: orders.length, orders });
    } catch (err) {
      console.error('getJerseyOrders error:', err);
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // ── POST: submit new order ──
  if (req.method === 'POST') {
    try {
      const settings = await getSiteSettings();
      if (settings.maintenanceMode) {
        return sendJson(res, 503, {
          success: false,
          error: 'Portal is currently undergoing scheduled maintenance. Jersey orders are temporarily paused.'
        });
      }
      if (!settings.jerseyPurchase) {
        return sendJson(res, 403, {
          success: false,
          error: 'Official jersey orders and purchases are currently closed by the organizers.'
        });
      }

      const payload = await parseBody(req);

      if (!payload.name || !payload.rollNo || !payload.transactionId) {
        return sendJson(res, 400, {
          success: false,
          error: 'Name, Roll Number, and Transaction ID are required.',
        });
      }

      const order = await addJerseyOrder(payload);
      return sendJson(res, 201, { success: true, order });
    } catch (err) {
      const isDup = err.code === 'DUPLICATE_TRANSACTION' || err.status === 409;
      return sendJson(res, isDup ? 409 : 400, {
        success: false,
        duplicate: isDup,
        error: err.message,
      });
    }
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
