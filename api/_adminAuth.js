import crypto from 'node:crypto';

// Same login as the rest of the admin panel (password sent as a Bearer token),
// but with no fallback password: if ADMIN_PASSWORD is not set, every admin request is refused.
export function isAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;

  const headers = req.headers || {};
  const auth = headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : String(headers['x-admin-key'] || '');
  if (!token) return false;

  const a = crypto.createHash('sha256').update(token).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function sendUnauthorized(res) {
  return res.status(401).json({
    error: process.env.ADMIN_PASSWORD
      ? 'Wrong admin password for Careers. It must match the server\'s ADMIN_PASSWORD.'
      : 'ADMIN_PASSWORD is not set on the server, so Careers admin is locked.',
  });
}
