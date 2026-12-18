'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Share2, CheckCircle, AlertCircle, ExternalLink, ArrowLeft, Zap, TrendingDown } from 'lucide-react';
import { fetchReport, submitLead } from '@/lib/api';
import type { ReportResult } from '@/lib/types';
import { usd } from '@/lib/utils';

const chevronSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<ReportResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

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
    ? Math.round((monthlySavings / report.totalCurrentMonthlyUsd) * 100) : 0;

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
        { name: 'Downgrade', value: 0, color: '#22c55e' },
        { name: 'Caching',   value: 0, color: '#3b82f6' },
        { name: 'Batch',     value: 0, color: '#8b5cf6' },
        { name: 'Routing',   value: 0, color: '#f59e0b' },
        { name: 'Committed', value: 0, color: '#ef4444' },
      ]
    )
    .filter((d) => d.value > 0.01);

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
      {/* Nav */}
      <nav style={{
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        background: 'rgba(9,9,11,0.85)', position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => router.push('/')} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)' }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #22c55e, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 12px rgba(34,197,94,0.4)' }}>
              <Zap size={14} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em' }}>TokenTrim</span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => router.push('/')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', cursor: 'pointer' }}>
              <ArrowLeft size={14} /> New analysis
            </button>
            <button onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: 6, background: copied ? 'rgba(34,197,94,0.1)' : 'var(--surface)', border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`, borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 500, color: copied ? '#22c55e' : 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}>
              <Share2 size={14} /> {copied ? 'Copied!' : 'Share'}
            </button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px 100px' }}>

        {/* Headline card */}
        <div className="animate-fade-up" style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 20, padding: '40px 40px', marginBottom: 24,
          position: 'relative', overflow: 'hidden',
        }}>
          {/* top accent line */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, #22c55e, transparent)' }} />
          {/* glow */}
          <div style={{ position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

          <p style={{ fontSize: 12, fontWeight: 700, color: '#22c55e', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Your savings potential</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'flex-end' }}>
            <div>
              <p style={{ fontSize: 'clamp(40px, 7vw, 72px)', fontWeight: 800, letterSpacing: '-0.04em', color: '#22c55e', lineHeight: 1 }}>
                {usd(report.totalAnnualSavingsUsd)}
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 6 }}>potential annual savings</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <StatRow label="Current monthly" value={usd(report.totalCurrentMonthlyUsd)} />
              <StatRow label="Optimised monthly" value={usd(report.totalOptimizedMonthlyUsd)} highlight />
              <StatRow label="Monthly savings" value={`${usd(monthlySavings)} (${savingsPct}%)`} highlight />
            </div>
          </div>
        </div>

        {/* Honest low-savings */}
        {report.totalAnnualSavingsUsd < 50 && (
          <div className="animate-fade-up" style={{
            background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: 14, color: '#fbbf24',
          }}>
            <strong>You&apos;re already running efficiently.</strong> Your setup leaves less than $50/yr on the table. We&apos;ll notify you if provider prices drop for your stack.
          </div>
        )}

        {/* Meterline CTA */}
        {monthlySavings > 1000 && (
          <div className="animate-fade-up" style={{
            background: 'var(--surface)', border: '1px solid rgba(34,197,94,0.25)',
            borderRadius: 16, padding: '24px 28px', marginBottom: 24,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(34,197,94,0.4), transparent)' }} />
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em', marginBottom: 6 }}>
                  You could save <span style={{ color: '#22c55e' }}>{usd(monthlySavings)}/mo</span> — Meterline can lock that in.
                </p>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 480, lineHeight: 1.6 }}>
                  Meterline sells committed-use API capacity at 20% off list price and routes each request to the cheapest qualifying model automatically.
                </p>
              </div>
              <a href="https://meterline.dev" target="_blank" rel="noopener noreferrer" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0,
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                border: 'none', borderRadius: 10, padding: '11px 20px',
                fontSize: 13, fontWeight: 700, color: '#fff', textDecoration: 'none',
                boxShadow: '0 0 24px rgba(34,197,94,0.25)',
              }}>
                Book a call <ExternalLink size={13} />
              </a>
            </div>
          </div>
        )}

        {/* Lever chart */}
        {leverData.length > 0 && (
          <div className="animate-fade-up" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px 24px', marginBottom: 24 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 20 }}>Savings by lever — monthly USD</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={leverData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => `$${v}`} tick={{ fontSize: 11, fill: '#52525b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => [usd(v), 'Monthly savings']}
                  contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                  labelStyle={{ color: 'var(--text)', fontWeight: 600 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {leverData.map((d, i) => <Cell key={i} fill={d.color} opacity={0.9} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Per-line breakdown */}
        <div className="animate-fade-up" style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 16 }}>Per-workload breakdown</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {report.lines.map((line) => (
              <div key={line.lineId} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.02em', marginBottom: 4 }}>{line.label}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {line.currentModelName}
                      <span style={{ margin: '0 8px', color: 'var(--text-dim)' }}>→</span>
                      <span style={{ color: '#22c55e', fontWeight: 600 }}>{line.recommendedModelName}</span>
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4, maxWidth: 420 }}>{line.recommendationReason}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 26, fontWeight: 800, color: '#22c55e', letterSpacing: '-0.03em', lineHeight: 1 }}>
                      {usd(line.levers.totalSavings)}
                      <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>/mo saved</span>
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>
                      {usd(line.levers.baseMonthlyUsd)} → {usd(line.levers.optimizedMonthlyUsd)}
                    </p>
                  </div>
                </div>

                {/* Lever pills */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: line.topOptions.length > 0 ? 16 : 0 }}>
                  {[
                    { label: 'Downgrade', v: line.levers.savingsDowngrade, color: '#22c55e' },
                    { label: 'Caching',   v: line.levers.savingsCaching,   color: '#3b82f6' },
                    { label: 'Batch',     v: line.levers.savingsBatch,     color: '#8b5cf6' },
                    { label: 'Routing',   v: line.levers.savingsRouting,   color: '#f59e0b' },
                    { label: 'Committed', v: line.levers.savingsCommitted, color: '#ef4444' },
                  ].map((lv) => (
                    <div key={lv.label} style={{
                      background: 'var(--surface-2)', border: '1px solid var(--border-subtle)',
                      borderRadius: 8, padding: '8px 10px', textAlign: 'center',
                    }}>
                      <p style={{ fontSize: 10, color: 'var(--text-dim)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 3 }}>{lv.label}</p>
                      <p style={{ fontSize: 13, fontWeight: 700, color: lv.v > 0.5 ? lv.color : 'var(--text-muted)' }}>{usd(lv.v)}</p>
                    </div>
                  ))}
                </div>

                {/* Top options */}
                {line.topOptions.length > 0 && (
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dim)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8 }}>Top model options</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {line.topOptions.map((opt, i) => (
                        <div key={opt.modelId} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          background: i === 0 ? 'rgba(34,197,94,0.05)' : 'var(--surface-2)',
                          border: `1px solid ${i === 0 ? 'rgba(34,197,94,0.15)' : 'var(--border-subtle)'}`,
                          borderRadius: 8, padding: '9px 14px', gap: 12,
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {i === 0 && <span style={{ fontSize: 10, fontWeight: 700, color: '#22c55e', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 100, padding: '1px 7px' }}>Best</span>}
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{opt.displayName}</span>
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)', flex: 1, textAlign: 'center', display: 'none' }} className="sm-show">{opt.tradeoff}</span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', flexShrink: 0 }}>{usd(opt.monthlyUsd)}/mo</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Lead capture */}
        <LeadCapture reportId={id} annualSavings={report.totalAnnualSavingsUsd} />

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-dim)', marginTop: 32 }}>
          Prices sourced from official provider docs · Pricing version {report.pricingVersion} ·{' '}
          <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'underline' }}>Run another analysis</Link>
        </p>
      </div>
    </main>
  );
}

function StatRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', width: 140 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: highlight ? '#22c55e' : 'var(--text)' }}>{value}</span>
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
    setLoading(true); setErr('');
    try {
      const { submitLead } = await import('@/lib/api');
      await submitLead({ reportId, email, company: company || undefined, role: role || undefined, monthlySpendBand: band || undefined, wantsPriceAlerts: alerts });
      setSubmitted(true);
    } catch {
      setErr('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)',
        borderRadius: 14, padding: '20px 24px',
      }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <CheckCircle size={18} color="#22c55e" />
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: 15 }}>Report sent to your inbox!</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>We&apos;ll notify you if prices change for your stack.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '28px 28px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(34,197,94,0.3), transparent)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <TrendingDown size={16} color="#22c55e" />
        <h3 style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.02em' }}>Save this report</h3>
      </div>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
        Get a link to this report in your inbox
        {annualSavings > 1000 ? " — and we'll reach out about locking in your savings with Meterline" : ''}.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input required type="email" placeholder="Work email *" value={email} onChange={(e) => setEmail(e.target.value)} className="input-base" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <input type="text" placeholder="Company (optional)" value={company} onChange={(e) => setCompany(e.target.value)} className="input-base" />
          <input type="text" placeholder="Role (optional)" value={role} onChange={(e) => setRole(e.target.value)} className="input-base" />
        </div>
        <select value={band} onChange={(e) => setBand(e.target.value)} className="input-base" style={{ backgroundImage: chevronSvg, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: 36 }}>
          <option value="">Monthly LLM spend (optional)</option>
          {['<$100', '$100–$500', '$500–$2k', '$2k–$10k', '$10k+'].map((b) => <option key={b} value={b} style={{ background: '#18181b' }}>{b}</option>)}
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer' }}>
          <input type="checkbox" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} style={{ width: 15, height: 15, accentColor: '#22c55e' }} />
          Notify me when prices change for my stack
        </label>
        {err && (
          <p style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#f87171' }}>
            <AlertCircle size={14} /> {err}
          </p>
        )}
        <button type="submit" disabled={loading} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          background: loading ? 'var(--surface-2)' : 'var(--surface-2)',
          border: '1px solid var(--border)', borderRadius: 10, padding: '12px 20px',
          fontSize: 14, fontWeight: 700, color: loading ? 'var(--text-muted)' : 'var(--text)',
          cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.15s',
          letterSpacing: '-0.01em',
        }}>
          {loading ? <><Spinner /> Sending…</> : 'Email me this report'}
        </button>
      </form>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: '#22c55e', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading report…</p>
      </div>
    </div>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>Report not found</p>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>This report may have expired or the link is incorrect.</p>
        <button onClick={onBack} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 22px', fontSize: 14, fontWeight: 600, color: 'var(--text)', cursor: 'pointer' }}>
          Start a new analysis
        </button>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span className="animate-spin-slow" style={{ display: 'inline-block', width: 15, height: 15, border: '2px solid rgba(255,255,255,0.15)', borderTopColor: 'var(--text-muted)', borderRadius: '50%' }} />
  );
}
