import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { connectDB } from '../db.js';

const DEFAULT_DEV_SECRET = 'dimple-super-secret-sakura-key-2026';
let warnedDefaultSecret = false;

function getJwtSecret() {
  const secret = process.env.SESSION_SECRET;
  const isDefault = !secret || secret.startsWith(DEFAULT_DEV_SECRET);
  if (isDefault && process.env.NODE_ENV === 'production' && !warnedDefaultSecret) {
    warnedDefaultSecret = true;
    console.warn('⚠️ [Security] SESSION_SECRET is unset or using the example default in production. Set a unique random SESSION_SECRET env var!');
  }
  return secret || DEFAULT_DEV_SECRET;
}

export function createRateLimiter({ windowMs = 15 * 60 * 1000, maxAttempts = 10, message = 'Too many requests. Please try again later.' } = {}) {
  const store = new Map();

  return function rateLimiter(req, res, next) {
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';
    const now = Date.now();

    // Prune expired entries occasionally to bound memory usage
    if (store.size > 500) {
      for (const [k, v] of store.entries()) {
        if (now > v.resetAt) store.delete(k);
      }
    }

    const current = store.get(ip) || { count: 0, resetAt: now + windowMs };

    if (now > current.resetAt) {
      current.count = 1;
      current.resetAt = now + windowMs;
    } else {
      current.count += 1;
    }

    store.set(ip, current);

    if (current.count > maxAttempts) {
      return res.status(429).json({
        success: false,
        error: message,
      });
    }

    next();
  };
}

export const rateLimitLogin = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

export async function requireAuth(req, res, next) {
  try {
    let token = req.cookies?.dimple_admin_token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Admin authentication required.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    // If MongoDB is connected, verify against DB
    const hasDB = await connectDB();
    if (hasDB) {
      const admin = await Admin.findById(decoded.id).select('-passwordHash');
      if (!admin) {
        return res.status(401).json({ success: false, error: 'Admin account not found or removed.' });
      }
      req.admin = admin;
    } else {
      // In-memory mock admin fallback
      req.admin = {
        _id: decoded.id,
        email: decoded.email,
        name: decoded.name || 'Dimple',
        role: 'owner',
      };
    }

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Session expired or invalid token. Please log in again.',
    });
  }
}

export function generateToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}
