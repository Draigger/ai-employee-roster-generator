import { parseShift, ShiftKind } from '../utils/shifts';

const BAR_COLORS: Record<ShiftKind, string> = {
  short: 'bg-shift-short',
  day: 'bg-shift-day',
  full: 'bg-shift-full',
  evening: 'bg-shift-evening',
};

/** One day: the hours, above a bar placed where the shift falls between 8:00 and 23:00. */
export function ShiftCell({ value }: { value: string | undefined }) {
  const text = value?.trim() ?? '';
  if (!text) return <span className="text-slate-500" title="No shift set">–</span>;
  if (text.toUpperCase() === 'OFF') return <span className="text-slate-500">Off</span>;

  const shift = parseShift(text);
  if (!shift) return <span>{text}</span>;

  return (
    <span className="block" title={text}>
      <span className="block whitespace-nowrap font-medium leading-5">{shift.label}</span>
      <span className="relative mt-0.5 block h-1.5 rounded-sm bg-slate-200/80" aria-hidden="true">
        <span
          className={`absolute inset-y-0 rounded-sm ${BAR_COLORS[shift.kind]}`}
          style={{ left: `${shift.left}%`, width: `${shift.width}%` }}
        />
      </span>
    </span>
  );
}

const LEGEND: [ShiftKind, string][] = [
  ['day', 'Day'],
  ['full', 'Full day'],
  ['evening', 'Evening'],
  ['short', 'Short day'],
];

export function ShiftLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft" aria-label="Shift colours">
      {LEGEND.map(([kind, label]) => (
        <li key={kind} className="flex items-center gap-2">
          <span className={`h-1.5 w-6 rounded-sm ${BAR_COLORS[kind]}`} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
