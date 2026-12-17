import { Brain } from 'lucide-react';
import { useRosterData } from '../context/RosterDataContext';
import { MONTH_NAMES } from '../utils/months';

export function MonthSelector({ onGenerate, disabled }: { onGenerate: () => void; disabled: boolean }) {
  const { period, setPeriod } = useRosterData();
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 2 + i);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-36">
        <label htmlFor="month" className="field-label">Month</label>
        <select
          id="month"
          value={period.month}
          onChange={(e) => setPeriod({ ...period, month: Number(e.target.value) })}
          className="field"
        >
          {MONTH_NAMES.map((name, index) => (
            <option key={name} value={index + 1}>{name}</option>
          ))}
        </select>
      </div>
      <div className="w-24">
        <label htmlFor="year" className="field-label">Year</label>
        <select
          id="year"
          value={period.year}
          onChange={(e) => setPeriod({ ...period, year: Number(e.target.value) })}
          className="field"
        >
          {years.map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
      </div>
      <button type="button" onClick={onGenerate} disabled={disabled} className="btn-primary">
        <Brain className="h-4 w-4" aria-hidden="true" />
        Generate {MONTH_NAMES[period.month - 1]} with AI
      </button>
    </div>
  );
}
