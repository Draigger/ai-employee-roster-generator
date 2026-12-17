import { useState } from 'react';
import { AiProgress } from '../components/AiProgress';
import { BaseRosterStart, DatasetPicker } from '../components/BaseRosterInput';
import { AnalysisResults, DatasetAnalysis } from '../components/DatasetAnalysis';
import { ErrorMessage } from '../components/ErrorMessage';
import { MonthSelector } from '../components/MonthSelector';
import { RosterTable } from '../components/RosterTable';
import { ShiftCell } from '../components/ShiftCell';
import { GeneratedRoster, useRosterData } from '../context/RosterDataContext';
import { MONTH_NAMES } from '../utils/months';
import { generateRosterForMonth } from '../utils/rosterGenerator';

const WEEKDAYS = ['Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PREVIEW: [string, string[]][] = [
  ['Morning', ['OFF', '9:00-17:00', '9:00-17:00', '9:00-17:00', '9:00-15:00']],
  ['Full day', ['9:00-20:30', '9:00-20:30', '9:00-22:00', '9:00-22:00', 'OFF']],
  ['Evening', ['13:30-20:30', '13:30-20:30', '14:00-22:00', '14:00-22:00', '9:00-15:00']],
];

function StartScreen() {
  return (
    <div className="grid items-center gap-10 py-4 xl:grid-cols-2 xl:gap-16 xl:py-14">
      <div className="max-w-xl">
        <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
          Let AI plan any month from the roster you already run
        </h1>
        <p className="mb-7 mt-4 text-lg leading-relaxed text-ink-soft">
          Upload your August 2025 roster. AI analyses its shift patterns, then rotates them across the month you choose.
        </p>
        <BaseRosterStart label="Upload roster" />
        <p className="mt-7 text-[15px] leading-relaxed text-ink-soft">
          Columns needed, in this order: Name, Shift, Designation, DEPT, Address, Van, then one per day from 04-Aug (Mon) to 31-Aug (Sun).
        </p>
      </div>

      <div className="hidden overflow-hidden rounded-lg border border-line bg-white sm:block" aria-hidden="true">
        <table className="w-full table-fixed border-separate border-spacing-0 font-grid text-sm tabular-nums xl:text-[15px]">
          <thead>
            <tr>
              <td className="w-24 border-b border-r border-line" />
              {WEEKDAYS.map((day) => (
                <td key={day} className={`border-b border-line px-1 py-3 text-ink-soft ${day === 'Sun' ? 'bg-slate-100' : ''}`}>{day}</td>
              ))}
            </tr>
          </thead>
          <tbody>
            {PREVIEW.map(([name, week]) => (
              <tr key={name} className="[&:not(:last-child)>td]:border-b">
                <td className="border-r border-line py-5 pl-4 font-semibold">{name}</td>
                {week.map((value, index) => (
                  <td key={index} className={`border-line px-1 py-5 ${index === WEEKDAYS.length - 1 ? 'bg-slate-100' : ''}`}>
                    <ShiftCell value={value} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MainRosterPage() {
  const { baseRosterData, pendingDataset, period, mainRoster, setMainRoster } = useRosterData();
  const [error, setError] = useState('');
  // Shown by the progress panel until it finishes
  const [draft, setDraft] = useState<GeneratedRoster | null>(null);

  if (pendingDataset) return <DatasetAnalysis />;
  if (baseRosterData.length === 0) return <StartScreen />;

  const handleGenerate = () => {
    setError('');
    try {
      setDraft({ ...period, employees: generateRosterForMonth(baseRosterData, period.month, period.year) });
    } catch (cause) {
      console.error('Error generating roster:', cause);
      setError('The roster couldn’t be generated. Check the uploaded file and try again.');
    }
  };

  const month = mainRoster && MONTH_NAMES[mainRoster.month - 1];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h1 className="mb-4 text-3xl font-bold tracking-tight">Monthly roster</h1>
          {/* Switching mid-generation would show a roster from the wrong dataset */}
          <fieldset disabled={draft !== null}><DatasetPicker /></fieldset>
        </div>
        <MonthSelector onGenerate={handleGenerate} disabled={draft !== null} />
      </div>
      <ErrorMessage>{error}</ErrorMessage>

      <details className="rounded-lg border border-line bg-white">
        <summary className="cursor-pointer px-4 py-3 font-semibold">AI analysis of this dataset</summary>
        <div className="border-t border-line p-4 sm:p-6"><AnalysisResults employees={baseRosterData} /></div>
      </details>

      {draft ? (
        <AiProgress
          title={`AI is building your ${MONTH_NAMES[draft.month - 1]} ${draft.year} roster`}
          steps={[
            `Processing ${draft.employees.length} employee schedules`,
            'Matching shift patterns to the calendar',
            'Applying the weekly rotation',
            'Finalising the roster',
          ]}
          employees={draft.employees}
          durationMs={4500}
          onDone={() => { setMainRoster(draft); setDraft(null); }}
        />
      ) : mainRoster && month ? (
        <RosterTable employees={mainRoster.employees} title={`${month} ${mainRoster.year}`} exportAs={{ month, year: mainRoster.year }} />
      ) : (
        <RosterTable employees={baseRosterData} title="Your base roster, August 2025" />
      )}
    </div>
  );
}
