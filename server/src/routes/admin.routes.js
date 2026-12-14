import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { participantSchema } from '../schemas/index.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(authenticate, authorize('ADMIN'));

router.get('/participants', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.role, u.created_at,
       (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id AND r.status = 'CONFIRMED')::int AS registrations
     FROM users u WHERE u.role <> 'ADMIN' ORDER BY u.name`);
  res.json(rows);
});

router.post('/participants', validate(participantSchema), async (req, res) => {
  const { name, email, password, role } = req.body;
  const { rows: [dup] } = await query('SELECT 1 FROM users WHERE email = $1', [email.toLowerCase()]);
  if (dup) throw new HttpError(409, 'Ya existe un participante con ese correo');
  const { rows: [user] } = await query(
    'INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id', [name, email.toLowerCase(), bcrypt.hashSync(password, 10), role]);
  res.status(201).json(user);
});

router.get('/stats', async (_req, res) => {
  const CONFIRMED = "r.event_id = e.id AND r.status = 'CONFIRMED'";
  const OCCUPANCY = `SELECT 100.0 * COUNT(r.id) / e.capacity AS pct FROM events e LEFT JOIN registrations r ON ${CONFIRMED} WHERE e.status = 'PUBLISHED' GROUP BY e.id`;
  const [totals, monthly, byCategory] = await Promise.all([
    query(`SELECT (SELECT COUNT(*) FROM events)::int AS events,
            (SELECT COUNT(*) FROM events WHERE status='DRAFT')::int AS drafts,
            (SELECT COUNT(*) FROM users WHERE role <> 'ADMIN')::int AS participants,
            (SELECT COUNT(*) FROM registrations WHERE status='CONFIRMED')::int AS registrations,
            (SELECT COUNT(*) FROM registrations WHERE status='CANCELLED')::int AS cancelled,
            (SELECT COALESCE(ROUND(AVG(pct)), 0) FROM (${OCCUPANCY}) t)::int AS avg_occupancy,
            (SELECT COALESCE(ROUND(100.0 * COUNT(*) FILTER (WHERE pct >= 50) / NULLIF(COUNT(*), 0)), 0) FROM (${OCCUPANCY}) t)::int AS healthy_pct,
            (SELECT COALESCE(ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'PUBLISHED') / NULLIF(COUNT(*), 0)), 0) FROM events)::int AS published_pct`),
    query(`SELECT m AS month,
             (SELECT COUNT(*) FROM events e WHERE date_trunc('month', e.created_at) = m)::int AS events,
             (SELECT COUNT(*) FROM registrations r WHERE r.status = 'CONFIRMED' AND date_trunc('month', r.created_at) = m)::int AS registrations,
             (SELECT COUNT(*) FROM users u WHERE u.role <> 'ADMIN' AND date_trunc('month', u.created_at) = m)::int AS users,
             (SELECT COUNT(*) FROM registrations r WHERE r.status = 'CANCELLED' AND date_trunc('month', r.created_at) = m)::int AS cancellations
           FROM generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') m ORDER BY m`),
    query(`SELECT c.name AS label, c.slug, COUNT(DISTINCT e.id)::int AS events, COUNT(r.id)::int AS value
           FROM categories c LEFT JOIN events e ON e.category_id = c.id LEFT JOIN registrations r ON ${CONFIRMED}
           GROUP BY c.id ORDER BY value DESC`),
  ]);
  res.json({ ...totals.rows[0], monthly: monthly.rows, byCategory: byCategory.rows });
});

export default router;
