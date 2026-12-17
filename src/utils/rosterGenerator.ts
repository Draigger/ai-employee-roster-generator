import { Employee, WeekSchedule } from '../types/roster';

export function generateRosterForNewEmployees(
  newEmployees: Employee[],
  baseRosterData: Employee[],
  targetMonth: number,
  targetYear: number
): Employee[] {
  if (baseRosterData.length === 0) {
    throw new Error('Base roster data is required to generate schedules for new employees');
  }

  // Calculate rotation pattern
  const baseMonth = 8; // August
  const baseYear = 2025;
  const monthsDiff = (targetYear - baseYear) * 12 + (targetMonth - baseMonth);
  
  let rotationPattern: number[];
  if (monthsDiff === 0) {
    rotationPattern = [0, 1, 2, 3]; // August: Week 1,2,3,4
  } else {
    rotationPattern = [2, 1, 0, 3]; // All other months: Week 3,2,1,4
  }
  
  // Get days in target month
  const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
  
  // Generate dates for the month
  const monthDates: string[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(targetYear, targetMonth - 1, day);
    const dayName = dayNames[date.getDay()];
    const monthName = monthNames[targetMonth - 1];
    monthDates.push(`${day.toString().padStart(2, '0')}-${monthName} (${dayName})`);
  }

  // Generate roster for new employees
  const processedEmployees: Employee[] = newEmployees.map(newEmployee => {
    // Use the employee's own schedule if it has values in the August 2025 base columns
    const ownWeekSchedules = extractWeekSchedules([newEmployee]);
    const hasOwnPattern = ownWeekSchedules.some(week => week[newEmployee.id].some(value => value.trim() !== ''));
    
    if (hasOwnPattern) {
      return generateRosterForEmployee(newEmployee, monthDates, ownWeekSchedules, rotationPattern, targetYear, targetMonth);
    }

    // Find matching employee from base data
    const matchingEmployee = findMatchingEmployee(newEmployee, baseRosterData);
    
    if (matchingEmployee) {
      // Use matching employee's pattern
      const templateEmployee = { ...newEmployee, schedule: matchingEmployee.schedule };
      // Extract from the template itself: new employee ids don't correspond to base employee ids
      const templateWeekSchedules = extractWeekSchedules([templateEmployee]);
      return generateRosterForEmployee(templateEmployee, monthDates, templateWeekSchedules, rotationPattern, targetYear, targetMonth);
    } else {
      // No match found, assign default schedule based on shift type
      const defaultSchedule = generateDefaultSchedule(newEmployee, monthDates);
      return { ...newEmployee, schedule: defaultSchedule };
    }
  });

  return processedEmployees;
}

function findMatchingEmployee(newEmployee: Employee, baseRosterData: Employee[]): Employee | null {
  // First, try to find exact match by shift and designation
  let match = baseRosterData.find(emp => 
    emp.shift === newEmployee.shift && emp.designation === newEmployee.designation
  );
  
  if (match) return match;
  
  // If no exact match, try to find by shift only
  match = baseRosterData.find(emp => emp.shift === newEmployee.shift);
  
  if (match) return match;
  
  // If still no match, try to find by designation only
  match = baseRosterData.find(emp => emp.designation === newEmployee.designation);
  
  return match || null;
}

function generateDefaultSchedule(employee: Employee, monthDates: string[]): { [key: string]: string } {
  const schedule: { [key: string]: string } = {};
  
  // Generate default schedule based on shift type
  monthDates.forEach((dateStr, dayIndex) => {
    const date = new Date();
    date.setDate(dayIndex + 1);
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
    
    // Default patterns based on shift type
    if (employee.shift.toLowerCase().includes('morning')) {
      schedule[dateStr] = dayOfWeek === 0 ? 'OFF' : '9:00-17:00'; // Sunday off
    } else if (employee.shift.toLowerCase().includes('evening')) {
      schedule[dateStr] = dayOfWeek === 0 ? 'OFF' : '13:30-20:30'; // Sunday off
    } else if (employee.shift.toLowerCase().includes('full')) {
      schedule[dateStr] = dayOfWeek === 0 ? 'OFF' : '9:00-20:30'; // Sunday off
    } else {
      // Default for unknown shift types
      schedule[dateStr] = dayOfWeek === 0 || dayOfWeek === 6 ? 'OFF' : '9:00-17:00'; // Weekend off
    }
  });
  
  return schedule;
}

function generateRosterForEmployee(
  employee: Employee,
  monthDates: string[],
  weekSchedules: WeekSchedule[],
  rotationPattern: number[],
  targetYear: number,
  targetMonth: number
): Employee {
  const newSchedule: { [key: string]: string } = {};
  
  monthDates.forEach((dateStr, dayIndex) => {
    const date = new Date(targetYear, targetMonth - 1, dayIndex + 1);
    const dayOfWeek = date.getDay();
    const weekDayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekOfMonth = Math.floor((dayIndex) / 7) % 4;
    const patternWeekIndex = rotationPattern[weekOfMonth];
    const weekSchedule = weekSchedules[patternWeekIndex];
    
    if (weekSchedule && weekSchedule[employee.id]) {
      const scheduleValue = weekSchedule[employee.id][weekDayIndex] || '';
      newSchedule[dateStr] = scheduleValue;
    } else {
      newSchedule[dateStr] = '';
    }
  });
  
  return { ...employee, schedule: newSchedule };
}

export function extractWeekSchedules(employees: Employee[]): WeekSchedule[] {
  // August 2025 weeks - corrected to match actual August 2025 calendar
  // Week 1: Aug 4-10 (Mon-Sun)
  const week1Days = ['04-Aug (Mon)', '05-Aug (Tue)', '06-Aug (Wed)', '07-Aug (Thurs)', '08-Aug (Fri)', '09-Aug (Sat)', '10-Aug (Sun)'];
  // Week 2: Aug 11-17 (Mon-Sun)
  const week2Days = ['11-Aug (Mon)', '12-Aug (Tue)', '13-Aug (Wed)', '14-Aug (Thurs)', '15-Aug (Fri)', '16-Aug (Sat)', '17-Aug (Sun)'];
  // Week 3: Aug 18-24 (Mon-Sun)
  const week3Days = ['18-Aug (Mon)', '19-Aug (Tue)', '20-Aug (Wed)', '21-Aug (Thurs)', '22-Aug (Fri)', '23-Aug (Sat)', '24-Aug (Sun)'];
  // Week 4: Aug 25-31 (Mon-Sun)
  const week4Days = ['25-Aug (Mon)', '26-Aug (Tue)', '27-Aug (Wed)', '28-Aug (Thurs)', '29-Aug (Fri)', '30-Aug (Sat)', '31-Aug (Sun)'];
  
  const weeks = [week1Days, week2Days, week3Days, week4Days];
  const weekSchedules: WeekSchedule[] = [];
  
  weeks.forEach((weekDays, weekIndex) => {
    const weekSchedule: WeekSchedule = {};
    employees.forEach(employee => {
      weekSchedule[employee.id] = weekDays.map(day => employee.schedule[day] || '');
    });
    
    // Fix Week 4 Thursday (28-Aug) by using Week 3 Thursday (21-Aug) schedule
    if (weekIndex === 3) { // Week 4 (index 3)
      employees.forEach(employee => {
        const week3ThursdaySchedule = employee.schedule['21-Aug (Thurs)'] || '';
        weekSchedule[employee.id][3] = week3ThursdaySchedule; // Thursday is index 3 (Mon=0, Tue=1, Wed=2, Thu=3)
      });
    }
    
    weekSchedules.push(weekSchedule);
  });
  
  return weekSchedules;
}

/** True when at least one shift sits in the August 2025 columns the rotation is built from */
export function hasBaseSchedule(employees: Employee[]): boolean {
  return extractWeekSchedules(employees).some(week =>
    employees.some(employee => week[employee.id].some(value => value.trim() !== ''))
  );
}

export function generateRosterForMonth(
  employees: Employee[], 
  targetMonth: number, 
  targetYear: number
): Employee[] {
  const weekSchedules = extractWeekSchedules(employees);
  
  // Calculate rotation pattern based on months since August 2025
  const baseMonth = 8; // August
  const baseYear = 2025;
  const monthsDiff = (targetYear - baseYear) * 12 + (targetMonth - baseMonth);
  
  // Rotation pattern: [1,2,3,4] -> [3,2,1,4] -> [3,2,1,4] -> ...
  let rotationPattern: number[];
  if (monthsDiff === 0) {
    rotationPattern = [0, 1, 2, 3]; // August: Week 1,2,3,4
  } else {
    rotationPattern = [2, 1, 0, 3]; // All other months: Week 3,2,1,4
  }
  
  // Get days in target month
  const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
  
  // Generate dates for the month
  const monthDates: string[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(targetYear, targetMonth - 1, day);
    const dayName = dayNames[date.getDay()];
    const monthName = monthNames[targetMonth - 1];
    monthDates.push(`${day.toString().padStart(2, '0')}-${monthName} (${dayName})`);
  }
  
  // Generate new roster
  const newEmployees: Employee[] = employees.map(employee => {
    const newSchedule: { [key: string]: string } = {};
    
    monthDates.forEach((dateStr, dayIndex) => {
      // Get the actual date
      const date = new Date(targetYear, targetMonth - 1, dayIndex + 1);
      
      // Get day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
      const dayOfWeek = date.getDay();
      
      // Convert to Monday=0, Tuesday=1, ..., Sunday=6 for our week arrays
      const weekDayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      
      // Calculate which week this date falls into
      // We'll use a simple approach: divide the month into 4 quarters
      // and cycle through the rotation pattern
      const weekOfMonth = Math.floor((dayIndex) / 7) % 4;
      
      // Get the rotation pattern week index
      const patternWeekIndex = rotationPattern[weekOfMonth];
      const weekSchedule = weekSchedules[patternWeekIndex];
      
      // Get the schedule for this day of the week from the selected pattern week
      if (weekSchedule && weekSchedule[employee.id]) {
        const scheduleValue = weekSchedule[employee.id][weekDayIndex] || '';
        newSchedule[dateStr] = scheduleValue;
      } else {
        newSchedule[dateStr] = '';
      }
    });
    
    return {
      ...employee,
      schedule: newSchedule
    };
  });
  
  return newEmployees;
}