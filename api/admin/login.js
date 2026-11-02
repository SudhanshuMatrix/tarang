import { handleCors, sendJson, parseBody } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const { username, password } = await parseBody(req);
    const expectedUser = process.env.ADMIN_USERNAME || 'ravin';
    const expectedPass = process.env.ADMIN_PASSWORD || 'ravin2024#gecv';

    if (username === expectedUser && password === expectedPass) {
      const token = 'trng-admin-token-' + Date.now();
      return sendJson(res, 200, {
        success: true,
        token,
        user: {
          username: expectedUser,
          role: 'Festival Sports Coordinator & Convener',
          institution: 'GEC Vaishali'
        }
      });
    }

    return sendJson(res, 401, {
      success: false,
      error: 'Invalid username or password'
    });
  } catch (err) {
    return sendJson(res, 400, { success: false, error: err.message });
  }
}
