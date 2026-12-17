import { Employee } from '../types/roster';

// Function to parse XLSX files
export function parseXLSX(file: File): Promise<Employee[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        // Dynamically import xlsx to avoid bundling issues
        const XLSX = await import('xlsx');
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Get the first worksheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to CSV format
        const csvContent = XLSX.utils.sheet_to_csv(worksheet);
        
        // Parse using existing CSV parser
        const employees = parseCSV(csvContent);
        resolve(employees);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export function parseCSV(csvContent: string): Employee[] {
  const lines = csvContent.trim().split('\n');
  
  // Skip empty lines
  const nonEmptyLines = lines.filter(line => line.trim().length > 0);
  if (nonEmptyLines.length < 2) {
    throw new Error('CSV file must contain at least a header row and one data row');
  }
  
  const headers = nonEmptyLines[0].split(',').map(h => h.replace(/"/g, '').trim());
  
  // Find date columns (they start from index 7)
  const dateColumns = headers.slice(6);
  
  const employees: Employee[] = [];
  
  for (let i = 1; i < nonEmptyLines.length; i++) {
    // Handle CSV parsing with quoted values
    const values = parseCSVLine(nonEmptyLines[i]);
    
    if (values.length < 6) continue;
    
    const schedule: { [key: string]: string } = {};
    dateColumns.forEach((dateHeader, index) => {
      const scheduleValue = values[6 + index] || '';
      schedule[dateHeader] = scheduleValue;
    });
    
    employees.push({
      id: i,
      name: values[0] || '',
      shift: values[1] || '',
      designation: values[2] || '',
      dept: values[3] || '',
      address: values[4] || '',
      van: values[5] || '',
      schedule
    });
  }
  
  return employees;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result.map(value => value.replace(/^"|"$/g, ''));
}