import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Brain, Check, Info } from 'lucide-react';
import { Employee } from '../types/roster';
import { buildRosterFacts, restoreNames } from '../utils/rosterFacts';
import { ErrorMessage } from './ErrorMessage';

interface Note {
  level: 'attention' | 'info' | 'good';
  title: string;
  detail: string;
}

const LEVELS = {
  attention: { label: 'Needs attention', Icon: AlertTriangle, className: 'bg-amber-100 text-amber-900' },
  info: { label: 'Good to know', Icon: Info, className: 'bg-blue-100 text-blue-900' },
  good: { label: 'Working well', Icon: Check, className: 'bg-emerald-100 text-emerald-900' },
};

async function requestReview(employees: Employee[], period: string, signal: AbortSignal): Promise<Note[]> {
  const response = await fetch('/api/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildRosterFacts(employees, period)),
    signal,
  }).catch((cause) => {
    if (signal.aborted) throw cause;
    throw new Error('The AI review couldn’t be reached. Check your internet connection and try again.');
  });
  if (response.status === 429) throw new Error('Too many reviews in a short time. Wait a minute, then try again.');

  const data = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(data?.notes)) {
    throw new Error(data?.error ?? 'The AI review failed. Try again in a minute.');
  }
  return data.notes;
}

export function AiReview({ employees, period }: { employees: Employee[]; period: string }) {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const handleReview = async () => {
    const current = new AbortController();
    controller.current = current;
    setError('');
    setIsLoading(true);
    try {
      setNotes(await requestReview(employees, period, current.signal));
    } catch (cause) {
      if (current.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : 'The AI review failed. Try again in a minute.');
    }
    setIsLoading(false);
  };

  return (
    <section aria-label="AI roster review" aria-busy={isLoading} className="mb-6 overflow-hidden rounded-lg bg-gradient-to-br from-ink via-[#2A2A66] to-[#4B2F96] text-white">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5">
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center" aria-hidden="true">
          {isLoading && <span className="absolute inset-1 rounded-full bg-[#9C85EA]/50 motion-safe:animate-ping" />}
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-shift-evening">
            <Brain className={`h-5 w-5 ${isLoading ? 'motion-safe:animate-pulse' : ''}`} />
          </span>
        </span>
        <div className="min-w-60 flex-1">
          <h3 className="text-lg font-semibold">AI roster review</h3>
          <p className="max-w-2xl text-[15px] text-slate-200" role="status">
            {isLoading
              ? `Gemini is reading your ${period} roster. This usually takes a few seconds.`
              : 'Gemini checks cover, long runs and days off. Names are replaced with numbers before sending; addresses and vans are never sent.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReview}
          disabled={isLoading}
          className="btn bg-white text-ink hover:bg-slate-200 focus-visible:outline-white"
        >
          {isLoading ? 'Reviewing…' : notes ? 'Review again' : 'Review with AI'}
        </button>
      </div>

      {error && <div className="px-5 pb-5"><ErrorMessage>{error}</ErrorMessage></div>}

      {notes && !isLoading && (
        <div className="bg-white text-ink">
          <ul className="divide-y divide-line border-x border-line">
            {notes.map((note, index) => {
              const { label, Icon, className } = LEVELS[note.level] ?? LEVELS.info;
              return (
                <li key={index} className="flex gap-4 px-5 py-4">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${className}`} title={label}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{label}</span>
                  </span>
                  <div>
                    <p className="font-semibold">{restoreNames(note.title, employees)}</p>
                    <p className="max-w-3xl text-[15px] leading-relaxed text-ink-soft">{restoreNames(note.detail, employees)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="rounded-b-lg border border-line px-5 py-3 text-sm text-ink-soft">
            AI can make mistakes. Check the roster before acting on a note.
          </p>
        </div>
      )}
    </section>
  );
}
