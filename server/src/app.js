import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { query } from './db/pool.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { errorHandler } from './middleware/validate.js';
import authRoutes from './routes/auth.routes.js';
import eventRoutes from './routes/events.routes.js';
import registrationRoutes from './routes/registrations.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/categories', async (_req, res) => res.json((await query('SELECT * FROM categories ORDER BY id')).rows));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/admin', adminRoutes);
app.use(errorHandler);

export default app;
