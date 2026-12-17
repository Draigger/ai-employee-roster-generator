import { useState } from 'react';
import { Download } from 'lucide-react';
import { AiProgress } from '../components/AiProgress';
import { BaseRosterStart } from '../components/BaseRosterInput';
import { DatasetAnalysis } from '../components/DatasetAnalysis';
import { ErrorMessage } from '../components/ErrorMessage';
import { FileImport } from '../components/FileImport';
import { MonthSelector } from '../components/MonthSelector';
import { RosterTable } from '../components/RosterTable';
import { GeneratedRoster, useRosterData } from '../context/RosterDataContext';
import { MONTH_NAMES } from '../utils/months';
import { generateRosterForNewEmployees } from '../utils/rosterGenerator';

const TEMPLATE = 'Name,Shift,Designation,DEPT,Address,Van\nExample Person,MORNING SHIFT,ATTENDANT,ATTENDANT,1 Sample Street,Route A - North\n';
const TEMPLATE_URL = `data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`;

export function NewEmployeeRosterPage() {
  const {
    baseRosterData, baseName, pendingDataset, period,
    newEmployees, newEmployeesName, setNewEmployees,
    newEmployeeRoster, setNewEmployeeRoster,
  } = useRosterData();
  const [error, setError] = useState('');
  // Shown by the progress panel until it finishes
  const [draft, setDraft] = useState<GeneratedRoster | null>(null);

  if (pendingDataset) return <DatasetAnalysis />;

  const handleGenerate = () => {
    setError('');
    try {
      const employees = generateRosterForNewEmployees(newEmployees, baseRosterData, period.month, period.year);
      setDraft({ ...period, employees });
    } catch (cause) {
      console.error('Error generating roster:', cause);
      setError('The roster couldn’t be generated. Check the new employee file and try again.');
    }
  };

  const hasBase = baseRosterData.length > 0;
  const isReady = hasBase && newEmployees.length > 0;
  const month = newEmployeeRoster && MONTH_NAMES[newEmployeeRoster.month - 1];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New employees</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            AI gives each new employee the schedule of someone with the same shift and job title in your base roster.
          </p>
          {isReady && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-ink-soft">
              <span>
                <strong className="font-semibold text-ink">{newEmployeesName}</strong>, {newEmployees.length} new, matched against {baseName}
              </span>
              <fieldset disabled={draft !== null}>
                <FileImport label="Replace file" compact onDataImported={setNewEmployees} />
              </fieldset>
            </div>
          )}
        </div>
        {isReady && <MonthSelector onGenerate={handleGenerate} disabled={draft !== null} />}
      </div>
      <ErrorMessage>{error}</ErrorMessage>

      {!hasBase && (
        <section className="max-w-2xl">
          <h2 className="mb-3 text-xl font-semibold">First, add your base roster</h2>
          <BaseRosterStart label="Upload base roster" />
        </section>
      )}

      {hasBase && !isReady && (
        <section className="max-w-2xl">
          <h2 className="mb-3 text-xl font-semibold">Add your new employees</h2>
          <FileImport label="Upload new employees" onDataImported={setNewEmployees} />
          <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
            List one person per row and leave out the daily shifts. Write shift types and job titles exactly as they appear in your base roster.
          </p>
          <a href={TEMPLATE_URL} download="new-employees-template.csv" className="btn-secondary mt-3">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download template
          </a>
        </section>
      )}

      {isReady && (draft ? (
        <AiProgress
          title={`AI is scheduling ${draft.employees.length} new ${draft.employees.length === 1 ? 'employee' : 'employees'}`}
          steps={[
            'Reading base roster patterns',
            'Matching shifts and job titles',
            `Applying the rotation for ${MONTH_NAMES[draft.month - 1]} ${draft.year}`,
            'Finalising the roster',
          ]}
          employees={draft.employees}
          durationMs={4500}
          onDone={() => { setNewEmployeeRoster(draft); setDraft(null); }}
        />
      ) : newEmployeeRoster && month ? (
        <RosterTable
          employees={newEmployeeRoster.employees}
          title={`New employees, ${month} ${newEmployeeRoster.year}`}
          exportAs={{ month, year: newEmployeeRoster.year }}
        />
      ) : (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Ready to schedule</h2>
          <ul className="max-w-3xl divide-y divide-line rounded-lg border border-line bg-white">
            {newEmployees.map((employee) => (
              <li key={employee.id} className="flex flex-wrap justify-between gap-x-6 px-4 py-2.5 text-[15px]">
                <span className="font-semibold">{employee.name}</span>
                <span className="text-ink-soft">{employee.designation}, {employee.shift}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
