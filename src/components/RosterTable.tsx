import { useId, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Employee } from '../types/roster';
import { isWorking } from '../utils/shifts';
import { AiReview } from './AiReview';
import { ExportButtons } from './ExportButtons';
import { ShiftCell, ShiftLegend } from './ShiftCell';

interface RosterTableProps {
  employees: Employee[];
  title: string;
  /** Set for generated rosters, which can be exported */
  exportAs?: { month: string; year: number };
}

type FilterKey = 'dept' | 'designation' | 'shift';

const FILTERS: { key: FilterKey; label: string; all: string }[] = [
  { key: 'dept', label: 'Department', all: 'All departments' },
  { key: 'designation', label: 'Job title', all: 'All job titles' },
  { key: 'shift', label: 'Shift type', all: 'All shift types' },
];
const NO_FILTERS: Record<FilterKey, string> = { dept: '', designation: '', shift: '' };

const DETAILS: { key: 'shift' | 'dept' | 'address' | 'van'; label: string }[] = [
  { key: 'shift', label: 'Shift type' },
  { key: 'dept', label: 'Department' },
  { key: 'address', label: 'Address' },
  { key: 'van', label: 'Van' },
];

// "07-Aug (Thurs)" -> { day: "7", weekday: "Thu" }
function splitDate(date: string) {
  const [dayMonth, weekday = ''] = date.split(' ');
  return {
    day: dayMonth.split('-')[0].replace(/^0/, ''),
    weekday: weekday.replace(/[()]/g, '').slice(0, 3),
  };
}

function dayClass(weekday: string) {
  const weekStart = weekday === 'Mon' ? 'border-l border-l-slate-400' : '';
  return `${weekStart} ${weekday === 'Sun' ? 'bg-slate-100' : 'bg-white'}`;
}

export function RosterTable({ employees, title, exportAs }: RosterTableProps) {
  const id = useId();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [showDetails, setShowDetails] = useState(false);

  const dates = useMemo(
    () => Object.keys(employees[0]?.schedule ?? {}).map((key) => ({ key, ...splitDate(key) })),
    [employees]
  );

  const options = useMemo(() => {
    const unique = (key: FilterKey) =>
      Array.from(new Set(employees.map((employee) => employee[key]).filter(Boolean))).sort();
    return { dept: unique('dept'), designation: unique('designation'), shift: unique('shift') };
  }, [employees]);

  // A filter left over from a previous roster is ignored if its value no longer exists
  const active = (key: FilterKey) => (options[key].includes(filters[key]) ? filters[key] : '');
  const visible = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    FILTERS.every(({ key }) => !active(key) || employee[key] === active(key))
  );
  const isFiltered = Boolean(search.trim()) || FILTERS.some(({ key }) => active(key));

  const clearFilters = () => {
    setSearch('');
    setFilters(NO_FILTERS);
  };

  const details = showDetails ? DETAILS : [];
  const headCell = 'sticky border-b border-line px-2 text-left';
  const nameColumn = 'sticky left-0 w-36 min-w-36 max-w-36 border-r border-r-slate-400 sm:w-56 sm:min-w-56 sm:max-w-56';

  return (
    <section aria-labelledby={`${id}-title`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="text-2xl font-semibold">{title}</h2>
          <p className="text-[15px] text-ink-soft" role="status">
            {isFiltered ? `Showing ${visible.length} of ${employees.length} employees` : `${employees.length} employees`}
          </p>
        </div>
        {exportAs && <ExportButtons employees={employees} {...exportAs} />}
      </div>

      {exportAs && <AiReview employees={employees} period={`${exportAs.month} ${exportAs.year}`} />}

      <div className="overflow-hidden rounded-lg border border-line bg-white">
        <div className="grid grid-cols-1 items-end gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor={`${id}-search`} className="field-label">Name</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-soft" aria-hidden="true" />
              <input
                id={`${id}-search`}
                type="search"
                placeholder="Search by name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field pl-9 placeholder:text-slate-500"
              />
            </div>
          </div>
          {FILTERS.map(({ key, label, all }) => (
            <div key={key}>
              <label htmlFor={`${id}-${key}`} className="field-label">{label}</label>
              <select
                id={`${id}-${key}`}
                value={active(key)}
                onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
                className="field"
              >
                <option value="">{all}</option>
                {options[key].map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-4 py-2">
          <ShiftLegend />
          <div className="flex flex-wrap items-center gap-x-5">
            {isFiltered && (
              <button type="button" onClick={clearFilters} className="min-h-8 text-sm font-semibold text-action underline underline-offset-2">
                Clear filters
              </button>
            )}
            <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={showDetails}
                onChange={(e) => setShowDetails(e.target.checked)}
                className="h-4 w-4 accent-action"
              />
              Show department, address and van
            </label>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="px-4 py-12 text-center text-lg font-semibold">No employees match these filters</p>
        ) : (
          <div
            className="max-h-[75vh] overflow-auto"
            tabIndex={0}
            role="region"
            aria-label={`${title}, scrollable table`}
          >
            <table className="w-full border-separate border-spacing-0 font-grid text-[15px] tabular-nums">
              <thead>
                <tr>
                  <th scope="col" className={`${headCell} ${nameColumn} top-0 z-30 h-12 bg-white px-3 font-semibold sm:px-4`}>
                    Employee
                  </th>
                  {details.map(({ key, label }) => (
                    <th key={key} scope="col" className={`${headCell} top-0 z-20 h-12 min-w-40 bg-white font-semibold`}>{label}</th>
                  ))}
                  {dates.map(({ key, day, weekday }) => (
                    <th key={key} scope="col" className={`${headCell} top-0 z-20 h-12 min-w-[100px] ${dayClass(weekday)}`}>
                      <span className="block text-sm font-normal leading-4 text-ink-soft">{weekday}</span>
                      <span className="block text-lg font-semibold leading-5">{day}</span>
                    </th>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className={`${headCell} ${nameColumn} top-12 z-30 h-8 border-b-slate-400 bg-white px-3 text-sm font-medium text-ink-soft sm:px-4`}>
                    On duty
                  </th>
                  {details.map(({ key }) => (
                    <td key={key} className={`${headCell} top-12 z-20 h-8 border-b-slate-400 bg-white`} />
                  ))}
                  {dates.map(({ key, weekday }) => (
                    <td key={key} className={`${headCell} top-12 z-20 h-8 border-b-slate-400 text-sm font-semibold ${dayClass(weekday)}`}>
                      {visible.filter((employee) => isWorking(employee.schedule[key])).length}
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((employee) => (
                  <tr key={employee.id}>
                    <th scope="row" className={`${nameColumn} z-10 border-b border-line bg-white px-3 py-2 text-left sm:px-4`}>
                      <span className="block font-semibold leading-5">{employee.name}</span>
                      <span className="block text-sm font-normal leading-4 text-ink-soft">{employee.designation}</span>
                    </th>
                    {details.map(({ key }) => (
                      <td key={key} className="border-b border-line px-2 py-2 leading-5">{employee[key] || '–'}</td>
                    ))}
                    {dates.map(({ key, weekday }) => (
                      <td key={key} className={`border-b border-line px-2 py-2 ${dayClass(weekday)}`}>
                        <ShiftCell value={employee.schedule[key]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
