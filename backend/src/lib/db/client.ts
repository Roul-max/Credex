import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL ?? '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('[db] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set — DB calls will fail.');
}

export const db = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

export async function saveReport(
  reportId: string,
  pricingVersion: string,
  inputsJson: object,
  resultsJson: object,
  totalCurrentMonthlyUsd: number,
  totalOptimizedMonthlyUsd: number,
  totalAnnualSavingsUsd: number
): Promise<void> {
  const { error } = await db.from('reports').upsert({
    id: reportId,
    pricing_version: pricingVersion,
    inputs_json: inputsJson,
    results_json: resultsJson,
    total_current_monthly_usd: totalCurrentMonthlyUsd,
    total_optimized_monthly_usd: totalOptimizedMonthlyUsd,
    total_annual_savings_usd: totalAnnualSavingsUsd,
  });
  if (error) throw new Error(`DB saveReport: ${error.message}`);
}

export async function getReport(reportId: string): Promise<Record<string, unknown> | null> {
  const { data, error } = await db
    .from('reports')
    .select('*')
    .eq('id', reportId)
    .single();
  if (error) return null;
  return data as Record<string, unknown>;
}

export async function saveLead(
  reportId: string,
  email: string,
  company: string | undefined,
  role: string | undefined,
  monthlySpendBand: string | undefined,
  wantsPriceAlerts: boolean
): Promise<void> {
  const { error } = await db.from('leads').insert({
    report_id: reportId,
    email,
    company,
    role,
    monthly_spend_band: monthlySpendBand,
    consent_accepted: true,
    wants_price_alerts: wantsPriceAlerts,
  });
  if (error) throw new Error(`DB saveLead: ${error.message}`);
}

export async function logAiUsage(
  model: string,
  inputTokens: number,
  outputTokens: number,
  estimatedCostUsd: number,
  status: 'success' | 'repaired' | 'failed' | 'timeout' | 'capped'
): Promise<void> {
  await db.from('ai_usage_logs').insert({
    model,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    estimated_cost_usd: estimatedCostUsd,
    status,
  });
}

export async function getDailyAiSpend(): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await db
    .from('ai_usage_logs')
    .select('estimated_cost_usd')
    .eq('usage_date', today);
  if (!data) return 0;
  return (data as { estimated_cost_usd: number }[]).reduce((s, r) => s + r.estimated_cost_usd, 0);
}
