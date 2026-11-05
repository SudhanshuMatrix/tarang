/**
 * TARANG 4.0 — /api/jersey-orders/[id]
 * PATCH  — update payment status (admin verify/reject)
 * DELETE — remove order (admin)
 */

import { handleCors, sendJson, parseBody } from '../_utils.js';
import { updateJerseyOrderStatus, deleteJerseyOrder } from '../_supabase.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  const urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  const pathParts = urlObj.pathname.split('/').filter(Boolean);
  // pathname: /api/jersey-orders/<id>
  const orderId = pathParts[pathParts.length - 1];

  if (!orderId) {
    return sendJson(res, 400, { success: false, error: 'Order ID is required.' });
  }

  if (req.method === 'PATCH') {
    try {
      const body = await parseBody(req);
      const updated = await updateJerseyOrderStatus(orderId, {
        paymentStatus: body.paymentStatus,
        verificationNote: body.verificationNote,
        verifiedBy: body.verifiedBy,
      });
      if (!updated) {
        return sendJson(res, 404, { success: false, error: 'Order not found.' });
      }
      return sendJson(res, 200, { success: true, order: updated });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const deleted = await deleteJerseyOrder(orderId);
      if (!deleted) {
        return sendJson(res, 404, { success: false, error: 'Order not found.' });
      }
      return sendJson(res, 200, { success: true, message: `Order ${orderId} deleted.` });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
