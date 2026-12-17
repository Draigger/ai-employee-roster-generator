import { memo, useEffect, useRef, useState } from 'react';
import { Brain, Check } from 'lucide-react';
import { Employee } from '../types/roster';
import { parseShift, ShiftKind } from '../utils/shifts';

// Lighter versions of the shift colours, for the dark panel
const MAP_COLORS: Record<ShiftKind, string> = {
  short: '#F3CF6B',
  day: '#E3A008',
  full: '#34B08F',
  evening: '#9C85EA',
};
const MAX_ROWS = 50;

/** The whole roster as a map: one row per employee, one column per day */
const RosterMap = memo(function RosterMap({ employees }: { employees: Employee[] }) {
  const rows = employees.slice(0, MAX_ROWS);
  const dates = Object.keys(rows[0]?.schedule ?? {});
  return (
    <svg viewBox={`0 0 ${dates.length * 10} ${rows.length * 10}`} preserveAspectRatio="none" className="block h-full w-full">
      {rows.flatMap((employee, row) => dates.map((date, column) => {
        const shift = parseShift(employee.schedule[date] ?? '');
        return shift && (
          <rect key={`${row}-${column}`} x={column * 10 + 0.75} y={row * 10 + 1.5} width={8.5} height={7} fill={MAP_COLORS[shift.kind]} />
        );
      }))}
    </svg>
  );
});

interface AiProgressProps {
  title: string;
  steps: string[];
  /** The roster drawn behind the scan line */
  employees: Employee[];
  durationMs: number;
  onDone: () => void;
}

export function AiProgress({ title, steps, employees, durationMs, onDone }: AiProgressProps) {
  const [progress, setProgress] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; });

  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => {
      const next = Math.min(((performance.now() - start) / durationMs) * 100, 100);
      setProgress(next);
      if (next === 100) {
        clearInterval(timer);
        onDoneRef.current();
      }
    }, 40);
    return () => clearInterval(timer);
  }, [durationMs]);

  const currentStep = Math.min(Math.floor((progress / 100) * steps.length), steps.length - 1);
  const mapHeight = Math.max(Math.min(employees.length, MAX_ROWS) * 6, 48);

  return (
    <section className="overflow-hidden rounded-lg bg-gradient-to-br from-ink via-[#2A2A66] to-[#4B2F96] p-5 text-white sm:p-8">
      <div className="flex items-center gap-4">
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center" aria-hidden="true">
          <span className="absolute inset-1 rounded-full bg-[#9C85EA]/50 motion-safe:animate-ping" />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-shift-evening">
            <Brain className="h-6 w-6 motion-safe:animate-pulse" />
          </span>
        </span>
        <h2 className="flex-1 text-xl font-semibold sm:text-2xl">{title}</h2>
        <span className="text-2xl font-semibold tabular-nums sm:text-3xl" aria-hidden="true">{Math.round(progress)}%</span>
      </div>

      <div
        role="progressbar"
        aria-label={title}
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-[#5B8DEF] to-[#B49CFF]" style={{ width: `${progress}%` }} />
      </div>

      <div className="mt-7 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ol className="space-y-3 text-[15px]">
          {steps.map((step, index) => (
            <li key={step} className={`flex items-center gap-3 ${index > currentStep ? 'text-white/60' : 'text-white'}`}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                {index < currentStep
                  ? <Check className="h-5 w-5 text-[#5FD3B3]" />
                  : <span className={`h-2.5 w-2.5 rounded-full ${index === currentStep ? 'bg-[#B49CFF] motion-safe:animate-bounce' : 'bg-white/30'}`} />}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="relative overflow-hidden rounded bg-black/20" style={{ height: mapHeight }} aria-hidden="true">
          <div className="h-full" style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }}>
            <RosterMap employees={employees} />
          </div>
          <div
            className="absolute inset-y-0 w-16 -translate-x-full border-r-2 border-white bg-gradient-to-r from-transparent to-white/30"
            style={{ left: `${progress}%` }}
          />
        </div>
      </div>
      <p className="sr-only" role="status">{steps[currentStep]}</p>
    </section>
  );
}
