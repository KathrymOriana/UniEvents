import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const readToken = (req) => {
  try { return jwt.verify(req.cookies?.token, env.jwtSecret); } catch { return null; }
};

export const optionalAuth = (req, _res, next) => { req.user = readToken(req); next(); };

export const authenticate = (req, res, next) => {
  req.user = readToken(req);
  return req.user ? next() : res.status(401).json({ message: 'Inicia sesión para continuar' });
};

export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : res.status(403).json({ message: 'No tienes permisos para esta acción' });
