import { Router } from 'express';
import { verifyCredentials, signToken, requirePortalAuth } from '../utils/auth.js';

export function createAuthRouter() {
  const router = Router();

  router.post('/login', (req, res) => {
    const { username, password } = req.body || {};
    if (!verifyCredentials(username, password)) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = signToken(username);
    res.json({
      token,
      user: {
        username: String(username).trim().toLowerCase(),
        role: 'admin'
      }
    });
  });

  router.get('/me', requirePortalAuth, (req, res) => {
    res.json({
      authenticated: true,
      user: {
        username: req.portalUser.sub,
        role: req.portalUser.role
      }
    });
  });

  return router;
}
