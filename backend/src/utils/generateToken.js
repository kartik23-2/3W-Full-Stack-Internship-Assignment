import jwt from 'jsonwebtoken';

/**
 * Sign a stateless JWT access token for the given user ID.
 * Stateless tokens avoid needing any separate sessions collection in MongoDB.
 */
export function generateToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}
