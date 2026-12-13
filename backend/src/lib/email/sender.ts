import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY ?? '');
const from = process.env.RESEND_FROM_EMAIL ?? 'TokenTrim <reports@tokentrim.dev>';
const appUrl = process.env.FRONTEND_URL ?? 'http://localhost:3000';

export async function sendReportEmail(
  email: string,
  reportId: string,
  totalCurrentMonthlyUsd: number,
  totalOptimizedMonthlyUsd: number,
  totalAnnualSavingsUsd: number
): Promise<void> {
  const reportUrl = `${appUrl}/r/${reportId}`;
  const savings = totalAnnualSavingsUsd.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const current = totalCurrentMonthlyUsd.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const optimized = totalOptimizedMonthlyUsd.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  await resend.emails.send({
    from,
    to: email,
    subject: `Your TokenTrim report — ${savings}/yr potential savings`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
        <h1 style="font-size:24px;font-weight:700;color:#0f172a;margin:0 0 8px">Your LLM Cost Report</h1>
        <p style="color:#475569;margin:0 0 24px">Here's a summary of your TokenTrim analysis.</p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
          <tr><td style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;color:#64748b;font-size:14px">Current monthly spend</td><td style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:600;text-align:right">${current}</td></tr>
          <tr><td style="padding:12px;border:1px solid #e2e8f0;color:#64748b;font-size:14px">Optimised monthly spend</td><td style="padding:12px;border:1px solid #e2e8f0;font-weight:600;text-align:right;color:#059669">${optimized}</td></tr>
          <tr><td style="padding:12px;background:#f0fdf4;border:1px solid #e2e8f0;color:#064e3b;font-size:14px;font-weight:600">Annual savings potential</td><td style="padding:12px;background:#f0fdf4;border:1px solid #e2e8f0;font-weight:700;text-align:right;color:#059669;font-size:18px">${savings}</td></tr>
        </table>
        <a href="${reportUrl}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 24px;text-decoration:none;font-weight:600;border-radius:4px">View Full Report →</a>
        <p style="color:#94a3b8;font-size:12px;margin-top:32px">TokenTrim by Meterline · <a href="${appUrl}" style="color:#94a3b8">tokentrim.dev</a></p>
      </div>
    `,
  });
}
