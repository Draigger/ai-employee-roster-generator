import { Download } from 'lucide-react';
import { Employee } from '../types/roster';
import { exportToCSV, exportToExcel } from '../utils/csvExporter';

interface ExportButtonsProps {
  employees: Employee[];
  month: string;
  year: number;
}

export function ExportButtons({ employees, month, year }: ExportButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => exportToExcel(employees, month, year)} className="btn-secondary">
        <Download className="h-4 w-4" aria-hidden="true" />
        Export Excel
        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-900">Recommended</span>
      </button>
      <button type="button" onClick={() => exportToCSV(employees, month, year)} className="btn-secondary">
        <Download className="h-4 w-4" aria-hidden="true" />
        Export CSV
      </button>
    </div>
  );
}
