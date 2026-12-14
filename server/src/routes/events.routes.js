import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js';
import { eventSchema } from '../schemas/index.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

const BASE = `
  SELECT e.*, c.name AS category, c.slug AS category_slug,
    (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status = 'CONFIRMED')::int AS registered
  FROM events e JOIN categories c ON c.id = e.category_id`;

router.get('/', optionalAuth, async (req, res) => {
  const { search, category, all } = req.query;
  const isAdmin = req.user?.role === 'ADMIN' && all === '1';
  const params = [];
  const where = [];
  if (!isAdmin) where.push(`e.status = 'PUBLISHED'`);
  if (search) { params.push(`%${search}%`); where.push(`(e.title ILIKE $${params.length} OR e.description ILIKE $${params.length})`); }
  if (category) { params.push(category); where.push(`c.slug = $${params.length}`); }
  const sql = `${BASE} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY e.start_at ASC`;
  const { rows } = await query(sql, params);
  res.json(rows);
});

router.get('/:id', optionalAuth, async (req, res) => {
  const { rows: [event] } = await query(`${BASE} WHERE e.id = $1`, [req.params.id]);
  if (!event || (event.status === 'DRAFT' && req.user?.role !== 'ADMIN')) throw new HttpError(404, 'El evento no existe');
  res.json(event);
});

const imagePath = (req) => (req.file ? `/uploads/${req.file.filename}` : null);

router.post('/', authenticate, authorize('ADMIN'), upload.single('image'), validate(eventSchema), async (req, res) => {
  const b = req.body;
  const { rows: [created] } = await query(
    `INSERT INTO events(title,description,category_id,start_at,location,modality,capacity,status,created_by,image_url,organizer,audience,duration_minutes)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
    [b.title, b.description, b.categoryId, b.startAt, b.location, b.modality, b.capacity, b.status, req.user.id, imagePath(req), b.organizer, b.audience, b.durationMinutes]);
  res.status(201).json(created);
});

router.put('/:id', authenticate, authorize('ADMIN'), upload.single('image'), validate(eventSchema), async (req, res) => {
  const b = req.body;
  const { rowCount } = await query(
    `UPDATE events SET title=$1,description=$2,category_id=$3,start_at=$4,location=$5,modality=$6,capacity=$7,status=$8,
       image_url=COALESCE($9,image_url), organizer=$10, audience=$11, duration_minutes=$12 WHERE id=$13`,
    [b.title, b.description, b.categoryId, b.startAt, b.location, b.modality, b.capacity, b.status, imagePath(req), b.organizer, b.audience, b.durationMinutes, req.params.id]);
  if (!rowCount) throw new HttpError(404, 'El evento no existe');
  res.json({ id: Number(req.params.id) });
});

router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  const { rows: [{ n }] } = await query('SELECT COUNT(*)::int AS n FROM registrations WHERE event_id = $1', [req.params.id]);
  if (n > 0) throw new HttpError(409, 'El evento tiene inscripciones. Cámbialo a "Cancelado" para conservar el historial.');
  await query('DELETE FROM events WHERE id = $1', [req.params.id]);
  res.status(204).end();
});

router.get('/:id/registrations', authenticate, authorize('ADMIN'), async (req, res) => {
  const { rows } = await query(
    `SELECT r.id, r.status, r.created_at, u.name, u.email, u.role
     FROM registrations r JOIN users u ON u.id = r.user_id WHERE r.event_id = $1 ORDER BY r.created_at`, [req.params.id]);
  res.json(rows);
});

export default router;
