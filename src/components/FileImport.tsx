import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Employee } from '../types/roster';
import { parseCSV, parseXLSX } from '../utils/csvParser';
import { ErrorMessage } from './ErrorMessage';

interface FileImportProps {
  onDataImported: (employees: Employee[], fileName: string) => void;
  /** Returns a message when the parsed file can't be used */
  validate?: (employees: Employee[]) => string | null;
  label: string;
  /** Show only the button, for replacing a file that is already loaded */
  compact?: boolean;
}

async function readEmployees(file: File): Promise<Employee[]> {
  const extension = file.name.toLowerCase().split('.').pop();
  if (extension === 'csv') return parseCSV(await file.text());
  if (extension === 'xlsx' || extension === 'xls') return parseXLSX(file);
  throw new Error('This file type isn’t supported. Choose a CSV or Excel file.');
}

export function FileImport({ onDataImported, validate, label, compact }: FileImportProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const importFile = async (file: File | undefined) => {
    if (!file || isReading) return;
    setError('');
    setIsReading(true);
    try {
      const employees = await readEmployees(file);
      const problem = employees.length === 0
        ? 'No employees found. Check that the file has Name, Shift, Designation, DEPT, Address and Van columns.'
        : validate?.(employees);
      if (problem) setError(problem);
      else onDataImported(employees, file.name);
    } catch (cause) {
      console.error('Error reading file:', cause);
      setError(cause instanceof Error ? cause.message : 'The file couldn’t be read. Save it again as CSV and retry.');
    } finally {
      setIsReading(false);
    }
  };

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    importFile(event.target.files?.[0]);
    event.target.value = ''; // lets the same file be chosen again after fixing it
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    importFile(event.dataTransfer.files[0]);
  };

  const button = (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      disabled={isReading}
      className={compact ? 'btn-secondary' : 'btn-primary'}
    >
      <Upload className="h-4 w-4" aria-hidden="true" />
      {isReading ? 'Reading file…' : label}
    </button>
  );

  return (
    <div className="space-y-3">
      {compact ? button : (
        <div
          onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border-2 border-dashed p-5 transition-colors ${
            isDragging ? 'border-action bg-blue-50' : 'border-slate-300 bg-white'
          }`}
        >
          {button}
          <span className="text-[15px] text-ink-soft">or drop a CSV or Excel file here</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleSelect}
        className="hidden"
        aria-label={label}
      />
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
