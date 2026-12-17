import { createContext, useContext, useState, ReactNode } from 'react';
import { Employee } from '../types/roster';

export interface Period {
  month: number;
  year: number;
}

/** A generated roster keeps its own period, so changing the picker never relabels it. */
export interface GeneratedRoster extends Period {
  employees: Employee[];
}

export interface Dataset {
  id: number;
  name: string;
  employees: Employee[];
}

interface RosterDataContextType {
  /** Every base roster analysed so far, so the user can switch between them */
  datasets: Dataset[];
  activeDataset: Dataset | null;
  /** Being analysed, or waiting for the user to choose whether to use it */
  pendingDataset: Dataset | null;
  startAnalysis: (employees: Employee[], name: string) => void;
  /** Saves the pending dataset, and switches to it when `use` is true */
  resolvePending: (use: boolean) => void;
  switchDataset: (id: number) => void;
  baseRosterData: Employee[];
  baseName: string;
  period: Period;
  setPeriod: (period: Period) => void;
  mainRoster: GeneratedRoster | null;
  setMainRoster: (roster: GeneratedRoster | null) => void;
  newEmployees: Employee[];
  newEmployeesName: string;
  setNewEmployees: (employees: Employee[], name: string) => void;
  newEmployeeRoster: GeneratedRoster | null;
  setNewEmployeeRoster: (roster: GeneratedRoster | null) => void;
}

const RosterDataContext = createContext<RosterDataContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function useRosterData() {
  const context = useContext(RosterDataContext);
  if (context === undefined) {
    throw new Error('useRosterData must be used within a RosterDataProvider');
  }
  return context;
}

function nextMonth(): Period {
  const today = new Date();
  const next = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  return { month: next.getMonth() + 1, year: next.getFullYear() };
}

export function RosterDataProvider({ children }: { children: ReactNode }) {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [pendingDataset, setPendingDataset] = useState<Dataset | null>(null);
  const [hires, setHires] = useState<{ employees: Employee[]; name: string }>({ employees: [], name: '' });
  const [period, setPeriod] = useState<Period>(nextMonth);
  const [mainRoster, setMainRoster] = useState<GeneratedRoster | null>(null);
  const [newEmployeeRoster, setNewEmployeeRoster] = useState<GeneratedRoster | null>(null);

  const activeDataset = datasets.find((dataset) => dataset.id === activeId) ?? null;

  const startAnalysis = (employees: Employee[], name: string) => {
    const names = datasets.map((dataset) => dataset.name);
    let uniqueName = name;
    for (let copy = 2; names.includes(uniqueName); copy++) uniqueName = `${name} (${copy})`;
    setPendingDataset({ id: Date.now(), name: uniqueName, employees });
  };

  // Generated rosters belong to the dataset they came from
  const switchDataset = (id: number) => {
    setActiveId(id);
    setMainRoster(null);
    setNewEmployeeRoster(null);
  };

  const resolvePending = (use: boolean) => {
    if (!pendingDataset) return;
    setDatasets([...datasets, pendingDataset]);
    if (use) switchDataset(pendingDataset.id);
    setPendingDataset(null);
  };

  return (
    <RosterDataContext.Provider
      value={{
        datasets,
        activeDataset,
        pendingDataset,
        startAnalysis,
        resolvePending,
        switchDataset,
        baseRosterData: activeDataset?.employees ?? [],
        baseName: activeDataset?.name ?? '',
        period,
        setPeriod,
        mainRoster,
        setMainRoster,
        newEmployees: hires.employees,
        newEmployeesName: hires.name,
        setNewEmployees: (employees, name) => {
          setHires({ employees, name });
          setNewEmployeeRoster(null);
        },
        newEmployeeRoster,
        setNewEmployeeRoster,
      }}
    >
      {children}
    </RosterDataContext.Provider>
  );
}
