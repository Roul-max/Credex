'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Sparkles, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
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
        setExpandedLines(new Set(res.workload.lines.map((l) => l.id)));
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
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold tracking-widest text-emerald-600 uppercase">A free tool by Meterline</span>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">TokenTrim</h1>
          </div>
          <span className="hidden sm:block text-sm text-slate-500">Free · No login · Instant results</span>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
        {/* Hero */}
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Stop overpaying for LLM APIs</h2>
          <p className="mt-2 text-slate-600 text-lg">Describe your workload and get an instant, deterministic cost breakdown with actionable savings across 6 providers.</p>
        </div>

        {/* AI Intake */}
        <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Describe your workload in plain English</h3>
            <span className="ml-auto text-xs text-slate-500">Optional — or fill the form below</span>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder={`e.g. "We run a support bot on GPT-4 class models, about 40k chats a month with a long system prompt, and a nightly job that tags 200k tickets."`}
            className="w-full rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={handleAiIntake}
              disabled={aiLoading || !description.trim()}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              <Sparkles className="h-4 w-4" />
              {aiLoading ? 'Extracting…' : 'Extract workload'}
            </button>
            {aiError && (
              <span className="flex items-center gap-1 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" /> {aiError}
              </span>
            )}
          </div>
        </section>

        {/* Workload Lines */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 text-lg">Workload lines</h3>
            <button onClick={addLine} className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
              <Plus className="h-4 w-4" /> Add line
            </button>
          </div>

          {lines.map((line, idx) => (
            <div key={line.id} className="rounded-xl border border-slate-200 bg-white shadow-sm">
              {/* Line header */}
              <div
                className="flex items-center gap-3 px-5 py-4 cursor-pointer"
                onClick={() => toggleExpand(line.id)}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{idx + 1}</span>
                <input
                  value={line.label}
                  onChange={(e) => updateLine(line.id, { label: e.target.value })}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Label (e.g. Support bot)"
                  className="flex-1 bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                {line.inferred && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">AI inferred</span>}
                <div className="flex items-center gap-2 ml-auto">
                  {lines.length > 1 && (
                    <button onClick={(e) => { e.stopPropagation(); removeLine(line.id); }} className="text-slate-400 hover:text-red-500 transition">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  {expandedLines.has(line.id) ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </div>
              </div>

              {/* Line fields */}
              {expandedLines.has(line.id) && (
                <div className="border-t border-slate-100 px-5 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Model">
                    <select value={line.modelId} onChange={(e) => updateLine(line.id, { modelId: e.target.value })} className={inputCls}>
                      {MODELS_CATALOG.map((m) => (
                        <option key={m.id} value={m.id}>{m.provider} — {m.displayName}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Task type">
                    <select value={line.taskType} onChange={(e) => updateLine(line.id, { taskType: e.target.value as TaskType })} className={inputCls}>
                      {Object.entries(TASK_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>

                  <Field label="Quality requirement">
                    <select value={line.qualityRequirement} onChange={(e) => updateLine(line.id, { qualityRequirement: e.target.value as QualityRequirement })} className={inputCls}>
                      {Object.entries(QUALITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>

                  <Field label="Requests / month">
                    <input type="number" min={1} value={line.requestsPerMonth} onChange={(e) => updateLine(line.id, { requestsPerMonth: parseInt(e.target.value) || 1 })} className={inputCls} />
                  </Field>

                  <Field label="Avg input tokens / request">
                    <input type="number" min={1} value={line.avgInputTokens} onChange={(e) => updateLine(line.id, { avgInputTokens: parseInt(e.target.value) || 1 })} className={inputCls} />
                  </Field>

                  <Field label="Avg output tokens / request">
                    <input type="number" min={1} value={line.avgOutputTokens} onChange={(e) => updateLine(line.id, { avgOutputTokens: parseInt(e.target.value) || 1 })} className={inputCls} />
                  </Field>

                  <Field label="Repeated prefix share (0–1)" hint="Fraction of input that is a fixed system prompt or shared context">
                    <input type="number" min={0} max={1} step={0.05} value={line.cachedPrefixFraction} onChange={(e) => updateLine(line.id, { cachedPrefixFraction: parseFloat(e.target.value) || 0 })} className={inputCls} />
                  </Field>

                  <Field label="Batchable share (0–1)" hint="Fraction of requests that can wait up to 24 hours">
                    <input type="number" min={0} max={1} step={0.05} value={line.batchableFraction} onChange={(e) => updateLine(line.id, { batchableFraction: parseFloat(e.target.value) || 0 })} className={inputCls} />
                  </Field>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* Submit */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={computing}
          className="w-full rounded-xl bg-slate-900 py-4 text-base font-bold text-white hover:bg-slate-800 disabled:opacity-60 transition"
        >
          {computing ? 'Computing savings…' : 'Calculate my savings →'}
        </button>

        <p className="text-center text-xs text-slate-400">No account needed. Results are instant and deterministic. Prices sourced from official provider docs.</p>
      </div>
    </main>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">{label}</label>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
      {children}
    </div>
  );
}

const inputCls = 'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400';
