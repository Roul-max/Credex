'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Sparkles, AlertCircle, ChevronDown, ChevronUp, ArrowRight, Zap } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { runIntake, computeReport } from '@/lib/api';
import { MODELS_CATALOG, TASK_LABELS, QUALITY_LABELS } from '@/lib/types';
import type { WorkloadLine, TaskType, QualityRequirement } from '@/lib/types';

function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    label: '',
    modelId: 'openai/gpt-4o',
    requestsPerMonth: 10000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    cachedPrefixFraction: 0,
    batchableFraction: 0,
  };
}

const PROVIDER_COLORS: Record<string, string> = {
  OpenAI: '#10b981',
  Anthropic: '#f59e0b',
  Google: '#3b82f6',
  Mistral: '#8b5cf6',
  DeepSeek: '#ef4444',
  'Together AI': '#06b6d4',
};

const chevronSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export default function HomePage() {
  const router = useRouter();
  const [lines, setLines] = useLocalStorage<WorkloadLine[]>('tt-workload', [newLine()]);
  const [description, setDescription] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState('');
  const [expandedLines, setExpandedLines] = useState<Set<string>>(new Set([lines[0]?.id ?? '']));

  function toggleExpand(id: string) {
    setExpandedLines((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); } else { next.add(id); }
      return next;
    });
  }

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLine() {
    const nl = newLine();
    setLines([...lines, nl]);
    setExpandedLines((prev) => new Set([...prev, nl.id]));
  }

  function removeLine(id: string) {
    if (lines.length === 1) return;
    setLines(lines.filter((l) => l.id !== id));
  }

  async function handleAiIntake() {
    if (!description.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await runIntake(description);
      if (res.fallback || !res.workload) {
        setAiError(res.error ?? 'Could not parse description. Please fill the form manually.');
      } else {
        setLines(res.workload.lines);
        setExpandedLines(new Set(res.workload.lines.map((l: WorkloadLine) => l.id)));
      }
    } catch {
      setAiError('AI intake failed. Please fill the form manually.');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSubmit() {
    setError('');
    for (const l of lines) {
      if (!l.label.trim()) { setError('Give each workload line a label.'); return; }
    }
    setComputing(true);
    try {
      const { reportId } = await computeReport(lines);
      router.push(`/report/${reportId}`);
    } catch {
      setError('Failed to compute report. Please try again.');
    } finally {
      setComputing(false);
    }
  }

  return (
    <main style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
      {/* Nav */}
      <nav style={{
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        background: 'rgba(9,9,11,0.85)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 12px rgba(34,197,94,0.4)',
            }}>
              <Zap size={14} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em' }}>TokenTrim</span>
            <span style={{
              fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'var(--text-muted)',
              textTransform: 'uppercase', borderLeft: '1px solid var(--border)', paddingLeft: 10, marginLeft: 2,
            }}>by Meterline</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Free · No login · Instant</span>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '64px 24px 120px' }}>

        {/* Hero */}
        <div className="animate-fade-up" style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'var(--accent-glow)', border: '1px solid rgba(34,197,94,0.2)',
            borderRadius: 100, padding: '4px 14px', marginBottom: 28,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#22c55e', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Free LLM Cost Optimizer</span>
          </div>
          <h1 style={{
            fontSize: 'clamp(36px, 6vw, 62px)', fontWeight: 800,
            letterSpacing: '-0.04em', lineHeight: 1.05,
            marginBottom: 20,
          }}>
            Stop guessing.<br />
            <span style={{ color: '#22c55e' }}>See your real LLM bill.</span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 500, margin: '0 auto', lineHeight: 1.65 }}>
            Describe your workload, get an instant breakdown of what you spend today and exactly how much you could save — across 6 providers.
          </p>
        </div>

        {/* AI Intake */}
        <div className="animate-fade-up" style={{ animationDelay: '0.08s', marginBottom: 28 }}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 24, position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 1,
              background: 'linear-gradient(90deg, transparent, rgba(34,197,94,0.5), transparent)',
            }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: 'var(--accent-glow)', border: '1px solid rgba(34,197,94,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={14} color="#22c55e" />
              </div>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Describe your workload in plain English</span>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>optional</span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={3}
              placeholder={`e.g. "We run a support bot on GPT-4 class models, about 40k chats a month with a long system prompt, and a nightly job that tags 200k tickets."`}
              className="input-base"
              style={{ resize: 'none', lineHeight: 1.6 }}
            />
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                onClick={handleAiIntake}
                disabled={aiLoading || !description.trim()}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: aiLoading || !description.trim() ? 'var(--surface-2)' : 'linear-gradient(135deg, #22c55e, #16a34a)',
                  border: '1px solid transparent',
                  borderRadius: 8, padding: '9px 18px',
                  fontSize: 13, fontWeight: 600,
                  color: aiLoading || !description.trim() ? 'var(--text-muted)' : '#fff',
                  cursor: aiLoading || !description.trim() ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s',
                  boxShadow: aiLoading || !description.trim() ? 'none' : '0 0 20px rgba(34,197,94,0.2)',
                }}
              >
                {aiLoading
                  ? <><Spinner /> Extracting…</>
                  : <><Sparkles size={14} /> Extract workload</>}
              </button>
              {aiError && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#f87171' }}>
                  <AlertCircle size={14} /> {aiError}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          <span style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>or fill manually</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
        </div>

        {/* Workload Lines */}
        <div className="animate-fade-up" style={{ animationDelay: '0.14s' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.02em' }}>Workload lines</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>One line per distinct LLM use case</p>
            </div>
            <button
              onClick={addLine}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '8px 14px',
                fontSize: 13, fontWeight: 600, color: 'var(--text)',
                cursor: 'pointer', transition: 'border-color 0.15s',
              }}
            >
              <Plus size={14} /> Add line
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {lines.map((line, idx) => {
              const provider = MODELS_CATALOG.find(m => m.id === line.modelId)?.provider ?? '';
              const dotColor = PROVIDER_COLORS[provider] ?? '#52525b';
              const isOpen = expandedLines.has(line.id);
              return (
                <div key={line.id} style={{
                  background: 'var(--surface)',
                  border: `1px solid ${isOpen ? 'var(--border)' : 'var(--border-subtle)'}`,
                  borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.15s',
                }}>
                  <div
                    onClick={() => toggleExpand(line.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '13px 18px', cursor: 'pointer',
                      background: isOpen ? 'var(--surface-2)' : 'transparent',
                    }}
                  >
                    <span style={{
                      width: 22, height: 22, borderRadius: 6,
                      background: 'var(--bg)', border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', flexShrink: 0,
                    }}>{idx + 1}</span>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
                    <input
                      value={line.label}
                      onChange={(e) => updateLine(line.id, { label: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="Label (e.g. Support bot)"
                      style={{
                        flex: 1, background: 'transparent', border: 'none', outline: 'none',
                        fontSize: 14, fontWeight: 500, color: 'var(--text)',
                      }}
                    />
                    {line.inferred && (
                      <span style={{
                        fontSize: 11, fontWeight: 600, color: '#f59e0b',
                        background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
                        borderRadius: 100, padding: '2px 8px',
                      }}>AI inferred</span>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
                      {lines.length > 1 && (
                        <button
                          onClick={(e) => { e.stopPropagation(); removeLine(line.id); }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)', padding: 4, borderRadius: 4 }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      <span style={{ color: 'var(--text-dim)' }}>
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </span>
                    </div>
                  </div>

                  {isOpen && (
                    <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '18px 18px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 14 }}>
                        <Field label="Model">
                          <select value={line.modelId} onChange={(e) => updateLine(line.id, { modelId: e.target.value })} className="input-base" style={{ backgroundImage: chevronSvg, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: 32 }}>
                            {MODELS_CATALOG.map((m) => <option key={m.id} value={m.id} style={{ background: '#18181b' }}>{m.provider} — {m.displayName}</option>)}
                          </select>
                        </Field>
                        <Field label="Task type">
                          <select value={line.taskType} onChange={(e) => updateLine(line.id, { taskType: e.target.value as TaskType })} className="input-base" style={{ backgroundImage: chevronSvg, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: 32 }}>
                            {Object.entries(TASK_LABELS).map(([k, v]) => <option key={k} value={k} style={{ background: '#18181b' }}>{v}</option>)}
                          </select>
                        </Field>
                        <Field label="Quality requirement">
                          <select value={line.qualityRequirement} onChange={(e) => updateLine(line.id, { qualityRequirement: e.target.value as QualityRequirement })} className="input-base" style={{ backgroundImage: chevronSvg, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: 32 }}>
                            {Object.entries(QUALITY_LABELS).map(([k, v]) => <option key={k} value={k} style={{ background: '#18181b' }}>{v}</option>)}
                          </select>
                        </Field>
                        <Field label="Requests / month">
                          <input type="number" min={1} value={line.requestsPerMonth} onChange={(e) => updateLine(line.id, { requestsPerMonth: parseInt(e.target.value) || 1 })} className="input-base" />
                        </Field>
                        <Field label="Avg input tokens">
                          <input type="number" min={1} value={line.avgInputTokens} onChange={(e) => updateLine(line.id, { avgInputTokens: parseInt(e.target.value) || 1 })} className="input-base" />
                        </Field>
                        <Field label="Avg output tokens">
                          <input type="number" min={1} value={line.avgOutputTokens} onChange={(e) => updateLine(line.id, { avgOutputTokens: parseInt(e.target.value) || 1 })} className="input-base" />
                        </Field>
                        <Field label="Cached prefix share" hint="Fraction of input that is a fixed system prompt (0–1)">
                          <input type="number" min={0} max={1} step={0.05} value={line.cachedPrefixFraction} onChange={(e) => updateLine(line.id, { cachedPrefixFraction: parseFloat(e.target.value) || 0 })} className="input-base" />
                        </Field>
                        <Field label="Batchable share" hint="Fraction of requests that can wait up to 24 h (0–1)">
                          <input type="number" min={0} max={1} step={0.05} value={line.batchableFraction} onChange={(e) => updateLine(line.id, { batchableFraction: parseFloat(e.target.value) || 0 })} className="input-base" />
                        </Field>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginTop: 18,
            background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: 10, padding: '12px 16px', fontSize: 13, color: '#f87171',
          }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}

        {/* Submit */}
        <div style={{ marginTop: 28 }}>
          <button
            onClick={handleSubmit}
            disabled={computing}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              background: computing ? 'var(--surface-2)' : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
              border: 'none', borderRadius: 12, padding: '16px 24px',
              fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em',
              color: computing ? 'var(--text-muted)' : '#fff',
              cursor: computing ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              boxShadow: computing ? 'none' : '0 0 40px rgba(34,197,94,0.25), 0 4px 16px rgba(0,0,0,0.5)',
            }}
          >
            {computing
              ? <><Spinner /> Computing savings…</>
              : <>Calculate my savings <ArrowRight size={18} /></>}
          </button>
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-dim)', marginTop: 12 }}>
            No account needed · Deterministic results · Prices from official provider docs
          </p>
        </div>
      </div>
    </main>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>{label}</label>
      {hint && <p style={{ fontSize: 11, color: 'var(--text-dim)', lineHeight: 1.4 }}>{hint}</p>}
      {children}
    </div>
  );
}

function Spinner() {
  return (
    <span className="animate-spin-slow" style={{
      display: 'inline-block', width: 15, height: 15,
      border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#fff', borderRadius: '50%',
    }} />
  );
}
