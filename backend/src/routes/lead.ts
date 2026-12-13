import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { saveLead, getReport } from '../lib/db/client.js';
import { sendReportEmail } from '../lib/email/sender.js';

const router = Router();

const LeadSchema = z.object({
  reportId: z.string().regex(/^[a-f0-9]{16}$/),
  email: z.string().email().max(254),
  company: z.string().max(120).optional(),
  role: z.string().max(120).optional(),
  monthlySpendBand: z.enum(['<$100', '$100–$500', '$500–$2k', '$2k–$10k', '$10k+']).optional(),
  wantsPriceAlerts: z.boolean().default(false),
});

router.post('/', async (req: Request, res: Response) => {
  const parsed = LeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid lead data.', details: parsed.error.flatten() });
  }

  const { reportId, email, company, role, monthlySpendBand, wantsPriceAlerts } = parsed.data;

  // Fetch report for email content
  const report = await getReport(reportId);
  if (!report) {
    return res.status(404).json({ error: 'Report not found.' });
  }

  try {
    await saveLead(reportId, email, company, role, monthlySpendBand, wantsPriceAlerts);
  } catch (err) {
    console.error('[lead] DB error:', err);
    return res.status(500).json({ error: 'Failed to save lead.' });
  }

  // Send email — non-blocking, don't fail the response if email fails
  sendReportEmail(
    email,
    reportId,
    report.total_current_monthly_usd as number,
    report.total_optimized_monthly_usd as number,
    report.total_annual_savings_usd as number
  ).catch((err) => console.error('[lead] email error:', err));

  return res.json({ ok: true });
});

export default router;
