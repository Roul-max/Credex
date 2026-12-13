import { Router, type Request, type Response } from 'express';
import { randomBytes } from 'crypto';
import { WorkloadInputSchema } from '../lib/cost-engine/schema.js';
import { computeReport } from '../lib/cost-engine/engine.js';
import { saveReport, getReport } from '../lib/db/client.js';
import { PRICING_DATA_VERSION } from '../lib/data/models.js';

const router = Router();

// POST /api/report — compute and persist a report
router.post('/', async (req: Request, res: Response) => {
  const parsed = WorkloadInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid workload input.', details: parsed.error.flatten() });
  }

  const reportId = randomBytes(8).toString('hex');

  let result;
  try {
    result = computeReport({ lines: parsed.data.lines }, reportId);
  } catch (err) {
    console.error('[report] engine error:', err);
    return res.status(500).json({ error: 'Cost engine failed.' });
  }

  try {
    await saveReport(
      reportId,
      PRICING_DATA_VERSION,
      { lines: parsed.data.lines },
      result,
      result.totalCurrentMonthlyUsd,
      result.totalOptimizedMonthlyUsd,
      result.totalAnnualSavingsUsd
    );
  } catch (err) {
    console.error('[report] DB save error:', err);
    // Return result even if DB save fails — don't block the user
  }

  return res.json({ reportId, result });
});

// GET /api/report/:id — fetch a saved report (public, sanitized)
router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!/^[a-f0-9]{16}$/.test(id)) {
    return res.status(400).json({ error: 'Invalid report ID.' });
  }

  const report = await getReport(id);
  if (!report) {
    return res.status(404).json({ error: 'Report not found.' });
  }

  // Strip any PII — only return sanitized fields
  const { inputs_json, results_json, total_current_monthly_usd, total_optimized_monthly_usd, total_annual_savings_usd, created_at, pricing_version } = report as Record<string, unknown>;
  return res.json({ inputs_json, results_json, total_current_monthly_usd, total_optimized_monthly_usd, total_annual_savings_usd, created_at, pricing_version });
});

export default router;
