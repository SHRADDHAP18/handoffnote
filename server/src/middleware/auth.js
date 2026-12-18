import jwt from 'jsonwebtoken';
import { AppError } from './errors.js';

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Please log in');
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    throw new AppError(401, 'Session expired, please log in again');
  }
  next();
}
