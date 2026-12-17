export interface Employee {
  id: number;
  name: string;
  shift: string;
  designation: string;
  dept: string;
  address: string;
  van: string;
  schedule: { [key: string]: string };
}

export interface RosterData {
  employees: Employee[];
  month: string;
  year: number;
  dates: string[];
}

export interface WeekSchedule {
  [employeeId: number]: string[];
}