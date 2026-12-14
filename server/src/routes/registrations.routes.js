import { Router } from 'express';
import { pool, query } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registrationSchema } from '../schemas/index.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(authenticate);

router.get('/me', async (req, res) => {
  const { rows } = await query(
    `SELECT r.id, r.status, r.created_at, e.id AS event_id, e.title, e.start_at, e.location, e.modality,
            c.name AS category, c.slug AS category_slug
     FROM registrations r JOIN events e ON e.id = r.event_id JOIN categories c ON c.id = e.category_id
     WHERE r.user_id = $1 ORDER BY e.start_at`, [req.user.id]);
  res.json(rows);
});

// La comprobación de vacantes se hace dentro de una transacción con bloqueo de fila
router.post('/', authorize('STUDENT', 'TEACHER'), validate(registrationSchema), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [event] } = await client.query('SELECT * FROM events WHERE id = $1 FOR UPDATE', [req.body.eventId]);
    if (!event || event.status !== 'PUBLISHED') throw new HttpError(400, 'Este evento no admite inscripciones');
    if (new Date(event.start_at) < new Date()) throw new HttpError(400, 'El evento ya comenzó o finalizó');
    const { rows: [{ n }] } = await client.query(
      `SELECT COUNT(*)::int AS n FROM registrations WHERE event_id = $1 AND status = 'CONFIRMED'`, [event.id]);
    if (n >= event.capacity) throw new HttpError(409, 'No quedan vacantes disponibles');
    const { rows } = await client.query(
      `INSERT INTO registrations(user_id, event_id) VALUES($1,$2)
       ON CONFLICT (user_id, event_id) DO UPDATE SET status = 'CONFIRMED' WHERE registrations.status = 'CANCELLED'
       RETURNING id, status`, [req.user.id, event.id]);
    if (!rows.length) throw new HttpError(409, 'Ya estás inscrito en este evento');
    await client.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

router.delete('/:id', async (req, res) => {
  const { rowCount } = await query(
    `UPDATE registrations SET status = 'CANCELLED' WHERE id = $1 AND user_id = $2`, [req.params.id, req.user.id]);
  if (!rowCount) throw new HttpError(404, 'La inscripción no existe');
  res.status(204).end();
});

export default router;
