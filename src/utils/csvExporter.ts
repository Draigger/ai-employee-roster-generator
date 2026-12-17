import { Employee } from '../types/roster';

export function exportToCSV(employees: Employee[], month: string, year: number): void {
  if (employees.length === 0) return;

  // Get all date columns from the first employee
  const dateColumns = Object.keys(employees[0].schedule);
  
  // Create header row
  const headers = [
    'Name',
    'Shift', 
    'Designation',
    'DEPT',
    'Address',
    'Van',
    ...dateColumns
  ];
  
  // Create data rows
  const rows = employees.map(employee => [
    employee.name,
    employee.shift,
    employee.designation,
    employee.dept,
    employee.address,
    employee.van,
    ...dateColumns.map(date => employee.schedule[date] || '')
  ]);
  
  // Combine headers and rows
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `Employee_Roster_${month}_${year}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(employees: Employee[], month: string, year: number): void {
  if (employees.length === 0) return;

  // Get all date columns from the first employee
  const dateColumns = Object.keys(employees[0].schedule);
  
  // Create HTML table for Excel export
  let htmlContent = `
    <table border="1">
      <thead>
        <tr style="background-color: #4F46E5; color: white; font-weight: bold;">
          <th>Name</th>
          <th>Shift</th>
          <th>Designation</th>
          <th>DEPT</th>
          <th>Address</th>
          <th>Van</th>`;
  
  // Add date headers
  dateColumns.forEach(date => {
    const [dateStr, dayStr] = date.split(' ');
    htmlContent += `<th style="text-align: center; min-width: 100px;">${dateStr}<br/><small>${dayStr?.replace(/[()]/g, '')}</small></th>`;
  });
  
  htmlContent += `
        </tr>
      </thead>
      <tbody>`;
  
  // Add employee rows
  employees.forEach((employee, index) => {
    const rowColor = index % 2 === 0 ? '#FFFFFF' : '#F9FAFB';
    htmlContent += `
      <tr style="background-color: ${rowColor};">
        <td style="font-weight: bold;">${employee.name}</td>
        <td>${employee.shift}</td>
        <td>${employee.designation}</td>
        <td>${employee.dept}</td>
        <td>${employee.address}</td>
        <td>${employee.van}</td>`;
    
    // Add schedule cells with color coding
    dateColumns.forEach(date => {
      const schedule = employee.schedule[date] || '';
      let cellStyle = 'text-align: center; padding: 4px;';
      
      if (schedule === 'OFF') {
        cellStyle += ' background-color: #FEE2E2; color: #991B1B; font-weight: bold;';
      } else if (schedule.includes('9:00-15:00') || schedule.includes('9:00-15:01')) {
        cellStyle += ' background-color: #FEF3C7; color: #92400E;';
      } else if (schedule.includes('22:00') || schedule.includes('22h00')) {
        cellStyle += ' background-color: #E0E7FF; color: #5B21B6;';
      } else if (schedule) {
        cellStyle += ' background-color: #D1FAE5; color: #065F46;';
      } else {
        cellStyle += ' background-color: #F3F4F6; color: #6B7280;';
      }
      
      htmlContent += `<td style="${cellStyle}">${schedule || '-'}</td>`;
    });
    
    htmlContent += '</tr>';
  });
  
  htmlContent += `
      </tbody>
    </table>`;
  
  // Create and download Excel file
  const blob = new Blob([htmlContent], { 
    type: 'application/vnd.ms-excel;charset=utf-8;' 
  });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `Employee_Roster_${month}_${year}.xls`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}