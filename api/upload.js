/**
 * TARANG 4.0 — /api/upload
 * Accepts multipart/form-data with an image file.
 * Uploads directly to Supabase Storage bucket "jersey-screenshots".
 * Returns the public URL.
 *
 * Works on Vercel Serverless (body size limit: 4.5MB by default;
 * set up Vercel function config to allow larger if needed).
 */

import { createClient } from '@supabase/supabase-js';
import { handleCors, sendJson } from './_utils.js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

const BUCKET = 'jersey-screenshots';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  if (!supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('your-project')) {
    return sendJson(res, 503, {
      success: false,
      error: 'Storage service not configured. Please contact Sports Desk.',
    });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Parse multipart form — read raw body chunks
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const rawBody = Buffer.concat(chunks);

    // Extract Content-Type boundary
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=(.+)$/);
    if (!boundaryMatch) {
      return sendJson(res, 400, { success: false, error: 'Invalid multipart form data.' });
    }

    const boundary = '--' + boundaryMatch[1];
    const parts = splitMultipart(rawBody, boundary);

    let fileBuffer = null;
    let fileName = '';
    let fileMime = 'image/jpeg';
    let folder = 'jersey-screenshots';

    for (const part of parts) {
      const { headers, body } = part;
      const contentDisp = headers['content-disposition'] || '';

      if (contentDisp.includes('name="folder"')) {
        folder = body.toString('utf8').trim();
        continue;
      }

      if (contentDisp.includes('name="file"')) {
        const fileNameMatch = contentDisp.match(/filename="([^"]+)"/);
        fileName = fileNameMatch ? fileNameMatch[1] : `upload-${Date.now()}.jpg`;
        fileMime = headers['content-type'] || 'image/jpeg';
        fileBuffer = body;
      }
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      return sendJson(res, 400, { success: false, error: 'No file received.' });
    }

    if (fileBuffer.length > 5 * 1024 * 1024) {
      return sendJson(res, 413, {
        success: false,
        error: 'File too large. Max allowed: 5MB.',
      });
    }

    // Sanitize and generate unique path
    const ext = fileName.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const storagePath = `${folder}/${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: fileMime,
        upsert: false,
      });

    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError);
      return sendJson(res, 500, {
        success: false,
        error: `Storage upload failed: ${uploadError.message}`,
      });
    }

    const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    const publicUrl = publicData?.publicUrl || '';

    return sendJson(res, 200, {
      success: true,
      url: publicUrl,
      path: storagePath,
    });
  } catch (err) {
    console.error('/api/upload error:', err);
    return sendJson(res, 500, { success: false, error: err.message || 'Upload failed.' });
  }
}

/**
 * Minimal multipart parser for Node.js Buffer.
 * Returns array of { headers: {}, body: Buffer }
 */
function splitMultipart(buffer, boundary) {
  const parts = [];
  const boundaryBuf = Buffer.from(boundary);
  const endBoundaryBuf = Buffer.from(boundary + '--');

  let pos = 0;
  while (pos < buffer.length) {
    const boundaryIdx = indexOf(buffer, boundaryBuf, pos);
    if (boundaryIdx === -1) break;

    pos = boundaryIdx + boundaryBuf.length;
    // Skip \r\n after boundary
    if (buffer[pos] === 0x0d && buffer[pos + 1] === 0x0a) pos += 2;
    else break;

    // Check for end boundary
    if (buffer.slice(pos, pos + 2).toString() === '--') break;

    // Read headers until \r\n\r\n
    const headerEnd = indexOf(buffer, Buffer.from('\r\n\r\n'), pos);
    if (headerEnd === -1) break;

    const headerStr = buffer.slice(pos, headerEnd).toString('utf8');
    const headers = {};
    for (const line of headerStr.split('\r\n')) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    }

    pos = headerEnd + 4; // skip \r\n\r\n

    // Find next boundary
    const nextBoundaryIdx = indexOf(buffer, boundaryBuf, pos);
    const bodyEnd = nextBoundaryIdx === -1 ? buffer.length : nextBoundaryIdx - 2; // -2 for \r\n before boundary

    parts.push({ headers, body: buffer.slice(pos, bodyEnd) });
    pos = nextBoundaryIdx === -1 ? buffer.length : nextBoundaryIdx;
  }
  return parts;
}

function indexOf(buf, search, start = 0) {
  for (let i = start; i <= buf.length - search.length; i++) {
    let found = true;
    for (let j = 0; j < search.length; j++) {
      if (buf[i + j] !== search[j]) { found = false; break; }
    }
    if (found) return i;
  }
  return -1;
}
