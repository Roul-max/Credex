import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import intakeRouter from './routes/intake.js';
import reportRouter from './routes/report.js';
import leadRouter from './routes/lead.js';
import ogRouter from './lib/og/image.js';
import { intakeRateLimit, leadRateLimit, reportRateLimit } from './middleware/rateLimit.js';

const app = express();
const PORT = process.env.PORT ?? 4000;
const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:3000';

app.set('trust proxy', 1);

app.use(cors({
  origin: [FRONTEND_URL, 'https://tokentrim.vercel.app'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json({ limit: '64kb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/intake', intakeRateLimit, intakeRouter);
app.use('/api/report', reportRateLimit, reportRouter);
app.use('/api/lead', leadRateLimit, leadRouter);
app.use('/api/og', ogRouter);

app.listen(PORT, () => {
  console.log(`[server] TokenTrim backend running on port ${PORT}`);
});

export default app;
