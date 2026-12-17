import { augustRosterCSV } from '../data/augustRoster';
import { useRosterData } from '../context/RosterDataContext';
import { parseCSV } from '../utils/csvParser';
import { hasBaseSchedule } from '../utils/rosterGenerator';
import { Employee } from '../types/roster';
import { FileImport } from './FileImport';

const SAMPLE_NAME = 'Sample data';

const checkBaseRoster = (employees: Employee[]) =>
  hasBaseSchedule(employees)
    ? null
    : 'No August 2025 shifts found. Name the date columns like “04-Aug (Mon)”, from 4 to 31 August.';

export function BaseRosterUpload({ label, compact }: { label: string; compact?: boolean }) {
  const { startAnalysis } = useRosterData();
  return <FileImport label={label} compact={compact} validate={checkBaseRoster} onDataImported={startAnalysis} />;
}

function SampleDataButton() {
  const { startAnalysis } = useRosterData();
  return (
    <button type="button" onClick={() => startAnalysis(parseCSV(augustRosterCSV), SAMPLE_NAME)} className="btn-secondary">
      Analyse sample data
    </button>
  );
}

/** First-run choice: upload a roster or try the sample */
export function BaseRosterStart({ label }: { label: string }) {
  return (
    <div className="space-y-5">
      <BaseRosterUpload label={label} />
      <div className="flex flex-wrap items-center gap-3">
        <SampleDataButton />
        <span className="text-[15px] text-ink-soft">50 made-up employees, to try it out</span>
      </div>
    </div>
  );
}

/** Switch between analysed datasets, or add another */
export function DatasetPicker() {
  const { datasets, activeDataset, switchDataset } = useRosterData();
  const hasSample = datasets.some((dataset) => dataset.name === SAMPLE_NAME);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-64 max-w-full">
        <label htmlFor="dataset" className="field-label">Dataset</label>
        <select
          id="dataset"
          value={activeDataset?.id}
          onChange={(e) => switchDataset(Number(e.target.value))}
          className="field"
        >
          {datasets.map(({ id, name, employees }) => (
            <option key={id} value={id}>{name} ({employees.length} employees)</option>
          ))}
        </select>
      </div>
      <BaseRosterUpload label="Analyse another roster" compact />
      {!hasSample && <SampleDataButton />}
    </div>
  );
}
