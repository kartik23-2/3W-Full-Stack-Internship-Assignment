import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createHttpError } from './errorMiddleware.js';

/**
 * Extract Bearer token from the Authorization header.
 */
function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Require a valid JWT token. Attaches `req.user` (safe user document) on success.
 */
export async function protect(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(createHttpError(401, 'Authentication required. Please sign in.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(createHttpError(401, 'Account not found. Please sign in again.'));
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Optionally attach `req.user` when a valid token is present.
 * Allows public feed endpoints to compute `isLiked` for signed-in visitors
 * while still serving anonymous users cleanly.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) {
      req.user = user;
    }
    return next();
  } catch {
    // Ignore invalid/expired tokens on optional public routes
    return next();
  }
}
