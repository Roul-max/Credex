import { Router, type Request, type Response } from 'express';
import { getReport } from '../lib/db/client.js';

const router = Router();

// GET /api/og/:reportId — returns an SVG Open Graph image
router.get('/:reportId', async (req: Request, res: Response) => {
  const { reportId } = req.params;
  if (!/^[a-f0-9]{16}$/.test(reportId)) {
    return res.status(400).send('Invalid report ID');
  }

  const report = await getReport(reportId);

  const savings = report
    ? `$${Math.round(report.total_annual_savings_usd as number).toLocaleString()}/yr`
    : 'Free LLM Cost Analysis';

  const current = report
    ? `$${Math.round(report.total_current_monthly_usd as number).toLocaleString()}/mo`
    : '';

  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="0" y="0" width="6" height="630" fill="#10b981"/>
  <text x="72" y="120" font-family="system-ui,sans-serif" font-size="22" fill="#10b981" font-weight="600" letter-spacing="3">TOKENTRIM BY METERLINE</text>
  <text x="72" y="260" font-family="system-ui,sans-serif" font-size="96" fill="#f8fafc" font-weight="800">${savings}</text>
  <text x="72" y="340" font-family="system-ui,sans-serif" font-size="36" fill="#94a3b8">potential annual savings on your LLM bill</text>
  ${current ? `<text x="72" y="420" font-family="system-ui,sans-serif" font-size="28" fill="#64748b">Current spend: ${current}</text>` : ''}
  <text x="72" y="560" font-family="system-ui,sans-serif" font-size="24" fill="#475569">tokentrim.dev · Free · No login required</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(svg);
});

export default router;
