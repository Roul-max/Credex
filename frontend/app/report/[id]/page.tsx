'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingDown, Share2, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { fetchReport, submitLead } from '@/lib/api';
import type { ReportResult } from '@/lib/types';
import { usd } from '@/lib/utils';

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<ReportResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetchReport(id).then((data) => {
      if (!data) setNotFound(true);
      else setReport(data.results_json);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <LoadingScreen />;
  if (notFound || !report) return <NotFound onBack={() => router.push('/')} />;

  const monthlySavings = report.totalCurrentMonthlyUsd - report.totalOptimizedMonthlyUsd;
  const savingsPct = report.totalCurrentMonthlyUsd > 0
    ? Math.round((monthlySavings / report.totalCurrentMonthlyUsd) * 100)
    : 0;

  const leverData = report.lines
    .reduce(
      (acc, l) => {
        acc[0].value += l.levers.savingsDowngrade;
        acc[1].value += l.levers.savingsCaching;
        acc[2].value += l.levers.savingsBatch;
        acc[3].value += l.levers.savingsRouting;
        acc[4].value += l.levers.savingsCommitted;
        return acc;
      },
      [
        { name: 'Downgrade', value: 0, color: '#10b981' },
        { name: 'Caching',   value: 0, color: '#3b82f6' },
        { name: 'Batch',     value: 0, color: '#8b5cf6' },
        { name: 'Routing',   value: 0, color: '#f59e0b' },
        { name: 'Committed', value: 0, color: '#ef4444' },
      ]
    )
    .filter((d) => d.value > 0.01);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <button onClick={() => router.push('/')} className="text-2xl font-bold text-slate-900">TokenTrim</button>
          <button
            onClick={() => navigator.clipboard.writeText(window.location.href)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 transition"
          >
            <Share2 className="h-4 w-4" /> Share report
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
        {/* Headline */}
        <div className="rounded-2xl bg-slate-900 text-white p-8">
          <p className="text-sm font-semibold text-emerald-400 uppercase tracking-widest mb-2">Your savings potential</p>
          <div className="flex flex-wrap gap-8 items-end">
            <div>
              <p className="text-5xl font-extrabold text-emerald-400">{usd(report.totalAnnualSavingsUsd)}</p>
              <p className="text-slate-400 mt-1">potential annual savings</p>
            </div>
            <div className="space-y-1">
              <StatRow label="Current monthly"   value={usd(report.totalCurrentMonthlyUsd)} />
              <StatRow label="Optimised monthly" value={usd(report.totalOptimizedMonthlyUsd)} highlight />
              <StatRow label="Monthly savings"   value={`${usd(monthlySavings)} (${savingsPct}%)`} highlight />
            </div>
          </div>
        </div>

        {/* Honest low-savings message */}
        {report.totalAnnualSavingsUsd < 50 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
            <strong>You&apos;re already running efficiently.</strong> Your setup leaves less than $50/yr on the table. We&apos;ll notify you if provider prices drop for your stack.
          </div>
        )}

        {/* Meterline CTA */}
        {monthlySavings > 1000 && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-6">
            <p className="font-bold text-slate-900 text-lg">You could save {usd(monthlySavings)}/mo — Meterline can lock that in.</p>
            <p className="text-slate-600 text-sm mt-1">Meterline sells committed-use API capacity at 20% off list price and routes each request to the cheapest qualifying model automatically.</p>
            <a
              href="https://meterline.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
            >
              Book a call with Meterline <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}

        {/* Lever chart */}
        {leverData.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Savings by lever (monthly, USD)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={leverData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v: number) => `$${v}`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => usd(v)} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {leverData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </section>
        )}

        {/* Per-line breakdown */}
        <section className="space-y-4">
          <h3 className="font-semibold text-slate-900 text-lg">Per-workload breakdown</h3>
          {report.lines.map((line) => (
            <div key={line.lineId} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-semibold text-slate-900">{line.label}</p>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {line.currentModelName} → <span className="text-emerald-600 font-medium">{line.recommendedModelName}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{line.recommendationReason}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-bold text-emerald-600">
                    {usd(line.levers.totalSavings)}<span className="text-sm font-normal text-slate-400">/mo saved</span>
                  </p>
                  <p className="text-xs text-slate-400">{usd(line.levers.baseMonthlyUsd)} → {usd(line.levers.optimizedMonthlyUsd)}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { label: 'Downgrade', v: line.levers.savingsDowngrade },
                  { label: 'Caching',   v: line.levers.savingsCaching },
                  { label: 'Batch',     v: line.levers.savingsBatch },
                  { label: 'Routing',   v: line.levers.savingsRouting },
                  { label: 'Committed', v: line.levers.savingsCommitted },
                ].map((lv) => (
                  <div key={lv.label} className="rounded-lg bg-slate-50 px-3 py-2 text-center">
                    <p className="text-xs text-slate-500">{lv.label}</p>
                    <p className="text-sm font-semibold text-slate-800">{usd(lv.v)}</p>
                  </div>
                ))}
              </div>

              {line.topOptions.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Top model options</p>
                  <div className="space-y-1.5">
                    {line.topOptions.map((opt) => (
                      <div key={opt.modelId} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
                        <span className="font-medium text-slate-800">{opt.displayName}</span>
                        <span className="text-slate-500 text-xs hidden sm:block">{opt.tradeoff}</span>
                        <span className="font-semibold text-slate-900">{usd(opt.monthlyUsd)}/mo</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>

        <LeadCapture reportId={id} annualSavings={report.totalAnnualSavingsUsd} />

        <p className="text-center text-xs text-slate-400">
          Prices sourced from official provider docs · Pricing version {report.pricingVersion} ·{' '}
          <Link href="/" className="underline">Run another analysis</Link>
        </p>
      </div>
    </main>
  );
}

function StatRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-400 text-sm w-36">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? 'text-emerald-400' : 'text-white'}`}>{value}</span>
    </div>
  );
}

function LeadCapture({ reportId, annualSavings }: { reportId: string; annualSavings: number }) {
  const [email, setEmail]     = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole]       = useState('');
  const [band, setBand]       = useState('');
  const [alerts, setAlerts]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      await submitLead({
        reportId,
        email,
        company: company || undefined,
        role: role || undefined,
        monthlySpendBand: band || undefined,
        wantsPriceAlerts: alerts,
      });
      setSubmitted(true);
    } catch {
      setErr('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 flex items-center gap-3">
        <CheckCircle className="h-6 w-6 text-emerald-600 shrink-0" />
        <div>
          <p className="font-semibold text-slate-900">Report sent to your inbox!</p>
          <p className="text-sm text-slate-600">We&apos;ll notify you if prices change for your stack.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-2 mb-1">
        <TrendingDown className="h-5 w-5 text-slate-700" />
        <h3 className="font-semibold text-slate-900">Save this report</h3>
      </div>
      <p className="text-sm text-slate-500 mb-5">
        Get a link to this report in your inbox
        {annualSavings > 1000 ? ' — and we\'ll reach out about locking in your savings with Meterline' : ''}.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input required type="email" placeholder="Work email *" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" placeholder="Company (optional)" value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} />
          <input type="text" placeholder="Role (optional)" value={role} onChange={(e) => setRole(e.target.value)} className={inputCls} />
        </div>
        <select value={band} onChange={(e) => setBand(e.target.value)} className={inputCls}>
          <option value="">Monthly LLM spend (optional)</option>
          {['<$100', '$100–$500', '$500–$2k', '$2k–$10k', '$10k+'].map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} className="rounded" />
          Notify me when prices change for my stack
        </label>
        {err && (
          <p className="flex items-center gap-1 text-sm text-red-600">
            <AlertCircle className="h-4 w-4" />{err}
          </p>
        )}
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition">
          {loading ? 'Sending…' : 'Email me this report'}
        </button>
      </form>
    </section>
  );
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center space-y-3">
        <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin mx-auto" />
        <p className="text-slate-600 font-medium">Loading report…</p>
      </div>
    </div>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center space-y-4">
        <p className="text-2xl font-bold text-slate-900">Report not found</p>
        <p className="text-slate-500">This report may have expired or the link is incorrect.</p>
        <button onClick={onBack} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition">
          Start a new analysis
        </button>
      </div>
    </div>
  );
}

const inputCls = 'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400';
