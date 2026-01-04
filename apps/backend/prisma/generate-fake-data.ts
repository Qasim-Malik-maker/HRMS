import { PrismaClient, Gender, MaritalStatus, EmployeeType, EmploymentStatus, AttendanceStatus, LeaveStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Random data generators
const firstNames = [
  'Ahmed', 'Ali', 'Hassan', 'Hussain', 'Muhammad', 'Fatima', 'Ayesha', 'Zainab', 'Maryam', 'Khadija',
  'Usman', 'Umar', 'Bilal', 'Hamza', 'Zain', 'Sara', 'Amina', 'Hira', 'Noor', 'Layla',
  'John', 'David', 'Michael', 'James', 'Robert', 'Emily', 'Sarah', 'Jessica', 'Emma', 'Olivia',
  'Daniel', 'Matthew', 'Christopher', 'Andrew', 'Joseph', 'Sophia', 'Isabella', 'Mia', 'Charlotte', 'Amelia'
];

const lastNames = [
  'Khan', 'Ahmed', 'Ali', 'Hassan', 'Hussain', 'Malik', 'Butt', 'Sheikh', 'Raza', 'Abbas',
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Khan', 'Ahmed', 'Ali', 'Hassan', 'Hussain', 'Malik', 'Butt', 'Sheikh', 'Raza', 'Abbas'
];

const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations', 'IT', 'Customer Support'];
const designations = [
  'Software Engineer', 'Senior Software Engineer', 'Team Lead', 'Manager', 'Senior Manager',
  'Sales Executive', 'Sales Manager', 'Marketing Specialist', 'HR Executive', 'HR Manager',
  'Accountant', 'Finance Manager', 'Operations Manager', 'IT Support', 'Customer Support Executive'
];

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomPhone(): string {
  return `+92-${randomInt(300, 399)}-${randomInt(1000000, 9999999)}`;
}

function randomCNIC(): string {
  return `${randomInt(10000, 99999)}-${randomInt(1000000, 9999999)}-${randomInt(1, 9)}`;
}

function randomEmail(firstName: string, lastName: string): string {
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com'];
  const random = randomInt(100, 999);
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${random}@${randomElement(domains)}`;
}

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday or Saturday
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

async function generateFakeData() {
  console.log('🌱 Starting fake data generation...');

  try {
    // Get existing company, departments, designations, and shifts
    const company = await prisma.company.findFirst();
    if (!company) {
      throw new Error('No company found. Please run seed first.');
    }

    const existingDepartments = await prisma.department.findMany({
      where: { companyId: company.id, isActive: true },
    });

    if (existingDepartments.length === 0) {
      throw new Error('No departments found. Please run seed first.');
    }

    const existingDesignations = await prisma.designation.findMany({
      where: { isActive: true },
    });

    if (existingDesignations.length === 0) {
      throw new Error('No designations found. Please run seed first.');
    }

    const shift = await prisma.shift.findFirst({
      where: { isActive: true },
    });

    if (!shift) {
      throw new Error('No shift found. Please run seed first.');
    }

    const leaveTypes = await prisma.leaveType.findMany({
      where: { isActive: true },
    });

    console.log(`✅ Found ${existingDepartments.length} departments, ${existingDesignations.length} designations`);

    // Get employee count for employee code generation
    const employeeCount = await prisma.employee.count();
    let employeeCodeCounter = employeeCount + 1;

    // Generate 50 employees
    const employees = [];
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    console.log('👥 Creating 50 employees...');

    for (let i = 0; i < 50; i++) {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      const email = randomEmail(firstName, lastName);
      const joiningDate = randomDate(threeMonthsAgo, new Date());

      // Create user
      const hashedPassword = await bcrypt.hash('Password@123', 10);
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          emailVerified: true,
          isActive: true,
        },
      });

      // Assign EMPLOYEE role
      const employeeRole = await prisma.role.findUnique({
        where: { name: 'EMPLOYEE' },
      });

      if (employeeRole) {
        await prisma.userRole.create({
          data: {
            userId: user.id,
            roleId: employeeRole.id,
          },
        });
      }

      // Select random department and designation
      const department = randomElement(existingDepartments);
      const designation = randomElement(existingDesignations.filter(d => d.departmentId === department.id));

      // Create employee
      const employeeCode = `EMP-${String(employeeCodeCounter++).padStart(4, '0')}`;
      const employee = await prisma.employee.create({
        data: {
          userId: user.id,
          companyId: company.id,
          departmentId: department.id,
          designationId: designation.id,
          employeeCode,
          firstName,
          lastName,
          email,
          phone: randomPhone(),
          cnic: randomCNIC(),
          dateOfBirth: randomDate(new Date(1980, 0, 1), new Date(2000, 11, 31)),
          gender: randomElement([Gender.MALE, Gender.FEMALE, Gender.OTHER]),
          maritalStatus: randomElement([MaritalStatus.SINGLE, MaritalStatus.MARRIED, MaritalStatus.DIVORCED, MaritalStatus.WIDOWED]),
          joiningDate,
          employmentType: randomElement([EmployeeType.PERMANENT, EmployeeType.CONTRACT, EmployeeType.INTERN, EmployeeType.TEMPORARY]),
          status: EmploymentStatus.ACTIVE,
        },
      });

      employees.push(employee);

      // Create default leave balance
      for (const leaveType of leaveTypes) {
        await prisma.leaveBalance.create({
          data: {
            employeeId: employee.id,
            leaveTypeId: leaveType.id,
            totalDays: leaveType.maxDays,
            usedDays: 0,
            year: new Date().getFullYear(),
          },
        });
      }

      // Assign shift
      await prisma.employeeShift.create({
        data: {
          employeeId: employee.id,
          shiftId: shift.id,
          startDate: joiningDate,
          isActive: true,
        },
      });

      // Create basic salary (random between 30000 and 200000)
      // Note: We'll skip salary creation for now as it requires salaryStructureId
      // Salary can be created later through the payroll module

      if ((i + 1) % 10 === 0) {
        console.log(`  ✅ Created ${i + 1}/50 employees`);
      }
    }

    console.log('✅ All 50 employees created');

    // Generate attendance records for the last 3 months
    console.log('📅 Creating attendance records for the last 3 months...');

    const today = new Date();
    const startDate = new Date(today);
    startDate.setMonth(startDate.getMonth() - 3);
    startDate.setHours(0, 0, 0, 0);

    let attendanceCount = 0;
    for (const employee of employees) {
      const currentDate = new Date(startDate);
      const employeeJoiningDate = new Date(employee.joiningDate);

      while (currentDate <= today) {
        // Skip if employee hasn't joined yet
        if (currentDate < employeeJoiningDate) {
          currentDate.setDate(currentDate.getDate() + 1);
          continue;
        }

        // Skip weekends (Saturday and Sunday)
        if (!isWeekend(currentDate)) {
          // 90% present, 5% absent, 5% leave
          const rand = Math.random();
          let status: AttendanceStatus;
          let clockIn: Date | null = null;
          let clockOut: Date | null = null;
          let workingHours: number | null = null;

          if (rand < 0.90) {
            // Present
            status = AttendanceStatus.PRESENT;
            // Random clock in between 8:00 AM and 10:00 AM
            clockIn = new Date(currentDate);
            clockIn.setHours(randomInt(8, 10), randomInt(0, 59), 0, 0);

            // Random clock out between 5:00 PM and 7:00 PM
            clockOut = new Date(currentDate);
            clockOut.setHours(randomInt(17, 19), randomInt(0, 59), 0, 0);

            // Calculate working hours (8-9 hours)
            workingHours = (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60);
            workingHours = Math.max(8, Math.min(9, workingHours));
          } else if (rand < 0.95) {
            // Absent
            status = AttendanceStatus.ABSENT;
          } else {
            // Leave
            status = AttendanceStatus.LEAVE;
          }

          await prisma.attendanceRecord.create({
            data: {
              employeeId: employee.id,
              date: currentDate,
              status,
              clockIn,
              clockOut,
              workHours: workingHours ? workingHours : null,
              location: status === AttendanceStatus.PRESENT ? 'Office' : null,
              notes: status === AttendanceStatus.ABSENT ? 'Absent' : status === AttendanceStatus.LEAVE ? 'On leave' : null,
            },
          });

          attendanceCount++;
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }

      if (employees.indexOf(employee) % 10 === 0) {
        console.log(`  ✅ Processed attendance for ${employees.indexOf(employee) + 1}/50 employees`);
      }
    }

    console.log(`✅ Created ${attendanceCount} attendance records`);

    // Generate some leave requests (about 20% of employees)
    console.log('🏖️  Creating leave requests...');

    const leaveRequestCount = Math.floor(employees.length * 0.2);
    const selectedEmployees = employees.sort(() => Math.random() - 0.5).slice(0, leaveRequestCount);

    let leaveRequestCreated = 0;
    for (const employee of selectedEmployees) {
      const leaveType = randomElement(leaveTypes);
      const leaveStartDate = randomDate(new Date(startDate), today);
      const days = randomInt(1, Math.min(5, leaveType.maxDays));
      const leaveEndDate = addDays(leaveStartDate, days - 1);

      // Skip if end date is in the future
      if (leaveEndDate > today) continue;

      await prisma.leaveRequest.create({
        data: {
          employeeId: employee.id,
          leaveTypeId: leaveType.id,
          startDate: leaveStartDate,
          endDate: leaveEndDate,
          totalDays: days,
          reason: randomElement([
            'Family emergency',
            'Personal work',
            'Medical appointment',
            'Vacation',
            'Sick leave',
            'Family event',
          ]),
          status: randomElement([LeaveStatus.APPROVED, LeaveStatus.PENDING, LeaveStatus.REJECTED]),
        },
      });

      leaveRequestCreated++;
    }

    console.log(`✅ Created ${leaveRequestCreated} leave requests`);

    console.log('🎉 Fake data generation completed successfully!');
    console.log(`\nSummary:`);
    console.log(`  - Employees: 50`);
    console.log(`  - Attendance records: ${attendanceCount}`);
    console.log(`  - Leave requests: ${leaveRequestCreated}`);
    console.log(`\nAll employees have default password: Password@123`);

  } catch (error) {
    console.error('❌ Error generating fake data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

generateFakeData()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

