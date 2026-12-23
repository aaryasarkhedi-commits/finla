import crypto from 'node:crypto';

const DEFAULT_USERNAME = process.env.PORTAL_USERNAME || 'admin@offroot.in';
const DEFAULT_PASSWORD = process.env.PORTAL_PASSWORD || 'OffRoot@2026';
const TOKEN_SECRET = process.env.PORTAL_SECRET || 'offroot-portal-hmac-secret-2026';

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

export function verifyCredentials(username, password) {
  if (!username || !password) return false;
  const userMatch = crypto.timingSafeEqual(
    sha256Buffer(String(username).trim().toLowerCase()),
    sha256Buffer(DEFAULT_USERNAME.trim().toLowerCase())
  );
  const passMatch = crypto.timingSafeEqual(
    sha256Buffer(String(password)),
    sha256Buffer(DEFAULT_PASSWORD)
  );
  return userMatch && passMatch;
}

export function signToken(username) {
  const payload = {
    sub: String(username).trim().toLowerCase(),
    role: 'admin',
    exp: Date.now() + 24 * 60 * 60 * 1000
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function requirePortalAuth(req, res, next) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: 'Authentication required. Please sign in to the OFF ROOT portal.' });
  }

  req.portalUser = payload;
  next();
}
