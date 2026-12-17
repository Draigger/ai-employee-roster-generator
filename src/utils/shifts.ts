export type ShiftKind = 'short' | 'day' | 'full' | 'evening';

export interface ParsedShift {
  kind: ShiftKind;
  label: string;
  /** Position of the shift on the cell's time axis, in percent */
  left: number;
  width: number;
}

const AXIS_START = 8;
const AXIS_END = 23;

const formatTime = (hours: string, minutes: string) => `${hours.padStart(2, '0')}:${minutes}`;

/** Reads values such as "9:00-17:00" and "14h00-22h00". Returns null for anything else. */
export function parseShift(value: string): ParsedShift | null {
  const match = value.trim().match(/^(\d{1,2})[:h](\d{2})\s*-\s*(\d{1,2})[:h](\d{2})$/i);
  if (!match) return null;

  const [, startHour, startMinute, endHour, endMinute] = match;
  const start = Number(startHour) + Number(startMinute) / 60;
  let end = Number(endHour) + Number(endMinute) / 60;
  if (end <= start) end += 24; // finishes after midnight

  let kind: ShiftKind = 'full';
  if (start >= 12) kind = 'evening';
  else if (end < 15.5) kind = 'short';
  else if (end <= 18) kind = 'day';

  const clamp = (time: number) => Math.min(Math.max(time, AXIS_START), AXIS_END);
  const span = AXIS_END - AXIS_START;

  return {
    kind,
    label: `${formatTime(startHour, startMinute)}-${formatTime(endHour, endMinute)}`,
    left: ((clamp(start) - AXIS_START) / span) * 100,
    width: ((clamp(end) - clamp(start)) / span) * 100,
  };
}

export const isWorking = (value: string | undefined) =>
  Boolean(value && value.trim() && value.trim().toUpperCase() !== 'OFF');
