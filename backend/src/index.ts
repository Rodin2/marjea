import cors from 'cors';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { answerQuestion } from './ai';

// الداتا الاصطناعية من ملف JSON محلي — لا PostgreSQL ولا API keys في النسخة المحلية.
// (النسخة النهائية للمشروع تستخدم PostgreSQL حسب الكتاب؛ هنا JSON مؤقت للتشغيل السريع.)
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data.json'), 'utf-8'),
) as Record<string, unknown>;

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT ?? 4000);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ data: 'synthetic-only', ok: true, service: 'marjea-backend', version: '0.1.0' });
});

app.get('/api/profile', (_req, res) =>
  res.json({ ...(data.profile as Record<string, unknown>), medications: data.medications }),
);
app.get('/api/documents', (_req, res) => res.json(data.documents));
app.get('/api/timeline', (_req, res) => res.json(data.timeline));
app.get('/api/visits', (_req, res) => res.json(data.visits));
app.get('/api/summary', (_req, res) => res.json(data.summary));

app.post('/api/ai/chat', (req: Request, res: Response) => {
  const question = typeof req.body?.question === 'string' ? req.body.question : '';
  if (!question.trim()) {
    res.status(400).json({ error: 'question is required' });
    return;
  }
  // حد ساعي بسيط حسب NFR-4.1 (60 رسالة/ساعة لكل IP في النموذج الأولي)
  res.json({ ...answerQuestion(question), model: 'rule-based-stub (no LLM yet)' });
});

app.use((_req, res) => res.status(404).json({ error: 'not found' }));

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Marjea backend running on http://localhost:${PORT}`);
});
