import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Dataset, useRosterData } from '../context/RosterDataContext';
import { Employee } from '../types/roster';
import { analyseRoster } from '../utils/rosterAnalysis';
import { parseShift } from '../utils/shifts';
import { AiProgress } from './AiProgress';

const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? '' : 's'}`;

export function AnalysisResults({ employees }: { employees: Employee[] }) {
  const analysis = useMemo(() => analyseRoster(employees), [employees]);

  return (
    <div>
      <p className="max-w-3xl text-lg leading-relaxed">
        Found {count(analysis.employees, 'employee')} across {count(analysis.departments, 'department')}, working {count(analysis.patterns.length, 'shift pattern')}.
        {analysis.quietestDay && ` Cover is lowest on ${analysis.quietestDay.date}, with ${analysis.quietestDay.onDuty} on duty.`}
      </p>
      <h3 className="mb-2 mt-5 font-semibold">Detected shift patterns</h3>
      <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
        {analysis.patterns.map(({ shift, employees: total, hours }) => (
          <li key={shift} className="border-t border-line py-2.5 text-[15px]">
            <span className="flex justify-between gap-4">
              <span className="font-medium">{shift || 'No shift given'}</span>
              <span className="text-ink-soft">{total}</span>
            </span>
            <span className="block font-grid text-ink-soft">
              {hours.slice(0, 3).map((value) => parseShift(value)?.label ?? value).join(', ') || 'No hours set'}
              {hours.length > 3 && ` and ${hours.length - 3} more`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PendingAnalysis({ dataset }: { dataset: Dataset }) {
  const { activeDataset, resolvePending } = useRosterData();
  const [isDone, setIsDone] = useState(false);

  if (!isDone) {
    return (
      <AiProgress
        title={`AI is analysing ${dataset.name}`}
        steps={[
          `Reading ${count(dataset.employees.length, 'employee schedule')}`,
          'Detecting shift patterns',
          'Checking cover for each day',
          'Learning the weekly rotation',
        ]}
        employees={dataset.employees}
        durationMs={5500}
        onDone={() => setIsDone(true)}
      />
    );
  }

  return (
    <section className="rounded-lg border border-line bg-white p-5 sm:p-8">
      <h2 className="mb-3 flex items-center gap-3 text-2xl font-semibold" role="status">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-shift-full text-white" aria-hidden="true">
          <Check className="h-5 w-5" />
        </span>
        AI analysis complete
      </h2>
      <AnalysisResults employees={dataset.employees} />
      <div className="mt-6 border-t border-line pt-5">
        {activeDataset && (
          <p className="mb-3 text-[15px] text-ink-soft">
            You’re using {activeDataset.name}. Either way, both stay in the dataset list so you can switch later.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => resolvePending(true)} className="btn-primary">
            {activeDataset ? `Switch to ${dataset.name}` : 'Use this dataset'}
          </button>
          {activeDataset && (
            <button type="button" onClick={() => resolvePending(false)} className="btn-secondary">
              Keep {activeDataset.name}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Analysis of a newly added roster, then the choice to use it */
export function DatasetAnalysis() {
  const { pendingDataset } = useRosterData();
  return pendingDataset && <PendingAnalysis key={pendingDataset.id} dataset={pendingDataset} />;
}
