import type { ReportResult, WorkloadLine } from './types';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function runIntake(description: string): Promise<{ workload?: { lines: WorkloadLine[] }; error?: string; fallback?: boolean }> {
  const res = await fetch(`${API}/api/intake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  });
  return res.json();
}

export async function computeReport(lines: WorkloadLine[]): Promise<{ reportId: string; result: ReportResult }> {
  const res = await fetch(`${API}/api/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lines }),
  });
  if (!res.ok) throw new Error('Failed to compute report');
  return res.json();
}

export async function fetchReport(reportId: string): Promise<{ results_json: ReportResult; inputs_json: { lines: WorkloadLine[] } } | null> {
  const res = await fetch(`${API}/api/report/${reportId}`);
  if (!res.ok) return null;
  return res.json();
}

export async function submitLead(data: {
  reportId: string;
  email: string;
  company?: string;
  role?: string;
  monthlySpendBand?: string;
  wantsPriceAlerts: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`${API}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}
