import { Employee } from '../types/roster';
import { isWorking, parseShift } from './shifts';

/** What the AI review receives. It must never contain names, addresses or vans. */
export interface RosterFacts {
  period: string;
  days: { date: string; onDuty: number; finishingAt22OrLater: number }[];
  employees: {
    id: string;
    jobTitle: string;
    daysWorked: number;
    daysOff: number;
    longestRunOfWorkDays: number;
    longestRunStarts: string;
    finishesAt22OrLater: number;
  }[];
  departments: { name: string; employees: number; datesWithNobodyOnDuty: string[] }[];
}

const isLateFinish = (value: string) => {
  const end = parseShift(value)?.label.split('-')[1];
  return end !== undefined && (end >= '22:00' || end < '05:00');
};

export function buildRosterFacts(employees: Employee[], period: string): RosterFacts {
  const dates = Object.keys(employees[0]?.schedule ?? {});
  const shiftOn = (employee: Employee, date: string) => employee.schedule[date] ?? '';

  return {
    period,
    days: dates.map((date) => ({
      date,
      onDuty: employees.filter((employee) => isWorking(shiftOn(employee, date))).length,
      finishingAt22OrLater: employees.filter((employee) => isLateFinish(shiftOn(employee, date))).length,
    })),
    employees: employees.map((employee, index) => {
      let run = 0;
      let longest = 0;
      let longestStart = '';
      dates.forEach((date, day) => {
        run = isWorking(shiftOn(employee, date)) ? run + 1 : 0;
        if (run > longest) {
          longest = run;
          longestStart = dates[day - run + 1];
        }
      });
      const daysWorked = dates.filter((date) => isWorking(shiftOn(employee, date))).length;
      return {
        id: `Employee ${index + 1}`,
        jobTitle: employee.designation,
        daysWorked,
        daysOff: dates.length - daysWorked,
        longestRunOfWorkDays: longest,
        longestRunStarts: longestStart,
        finishesAt22OrLater: dates.filter((date) => isLateFinish(shiftOn(employee, date))).length,
      };
    }),
    departments: Array.from(new Set(employees.map((employee) => employee.dept))).map((name) => {
      const team = employees.filter((employee) => employee.dept === name);
      return {
        name,
        employees: team.length,
        datesWithNobodyOnDuty: dates.filter((date) => !team.some((employee) => isWorking(shiftOn(employee, date)))),
      };
    }),
  };
}

/** Puts real names back in place of "Employee 12" */
export const restoreNames = (text: string, employees: Employee[]) =>
  text.replace(/\bEmployee (\d+)\b/g, (placeholder, number) => employees[Number(number) - 1]?.name || placeholder);
