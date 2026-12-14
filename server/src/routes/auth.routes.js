import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from '../schemas/index.js';

const router = Router();
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

router.post('/login', validate(loginSchema), async (req, res) => {
  const { rows: [user] } = await query('SELECT * FROM users WHERE email = $1', [req.body.email.toLowerCase()]);
  if (!user || !bcrypt.compareSync(req.body.password, user.password_hash)) {
    return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, { expiresIn: '8h' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 8 * 3600 * 1000 });
  return res.json(publicUser(user));
});

router.post('/logout', (_req, res) => { res.clearCookie('token'); res.status(204).end(); });

router.get('/me', authenticate, async (req, res) => {
  const { rows: [user] } = await query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  return user ? res.json(publicUser(user)) : res.status(401).json({ message: 'Sesión no válida' });
});

export default router;
