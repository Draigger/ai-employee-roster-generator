import { Employee } from '../types/roster';
import { isWorking } from './shifts';

export interface RosterAnalysis {
  employees: number;
  departments: number;
  patterns: { shift: string; employees: number; hours: string[] }[];
  quietestDay: { date: string; onDuty: number } | null;
}

/** Facts read from the roster itself, shown as the result of the AI analysis */
export function analyseRoster(employees: Employee[]): RosterAnalysis {
  const shifts = Array.from(new Set(employees.map((employee) => employee.shift)));
  const patterns = shifts.map((shift) => {
    const group = employees.filter((employee) => employee.shift === shift);
    const hours = new Set(group.flatMap((employee) => Object.values(employee.schedule)).filter(isWorking));
    return { shift, employees: group.length, hours: Array.from(hours) };
  }).sort((a, b) => b.employees - a.employees);

  const cover = Object.keys(employees[0]?.schedule ?? {}).map((date) => ({
    date,
    onDuty: employees.filter((employee) => isWorking(employee.schedule[date])).length,
  }));

  return {
    employees: employees.length,
    departments: new Set(employees.map((employee) => employee.dept)).size,
    patterns,
    quietestDay: cover.length > 0 ? cover.reduce((low, day) => (day.onDuty < low.onDuty ? day : low)) : null,
  };
}
