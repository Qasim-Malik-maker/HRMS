import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create default roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Administrator with full access',
      isActive: true,
    },
  });

  const hrRole = await prisma.role.upsert({
    where: { name: 'HR' },
    update: {},
    create: {
      name: 'HR',
      description: 'Human Resources role',
      isActive: true,
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'MANAGER' },
    update: {},
    create: {
      name: 'MANAGER',
      description: 'Manager role',
      isActive: true,
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: 'EMPLOYEE' },
    update: {},
    create: {
      name: 'EMPLOYEE',
      description: 'Employee role',
      isActive: true,
    },
  });

  console.log('✅ Roles created');

  // Create default company
  const company = await prisma.company.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'HRMS Company',
      legalName: 'HRMS Company Pvt Ltd',
      email: 'info@hrms.com',
      phone: '+92-300-1234567',
      address: '123 Main Street',
      city: 'Karachi',
      country: 'Pakistan',
      isActive: true,
    },
  });

  console.log('✅ Company created');

  // Create default department
  const department = await prisma.department.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      companyId: company.id,
      name: 'Human Resources',
      code: 'HR',
      description: 'Human Resources Department',
      isActive: true,
    },
  });

  console.log('✅ Department created');

  // Create default designation
  const designation = await prisma.designation.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      departmentId: department.id,
      title: 'HR Manager',
      code: 'HR-MGR',
      level: 'Senior',
      isActive: true,
    },
  });

  console.log('✅ Designation created');

  // Create default leave types
  const leaveTypes = [
    {
      name: 'Annual Leave',
      code: 'ANNUAL',
      maxDays: 30,
      carryForward: true,
      maxCarryForward: 5,
      isPaid: true,
      requiresApproval: true,
    },
    {
      name: 'Sick Leave',
      code: 'SICK',
      maxDays: 10,
      carryForward: false,
      isPaid: true,
      requiresApproval: true,
    },
    {
      name: 'Casual Leave',
      code: 'CASUAL',
      maxDays: 10,
      carryForward: false,
      isPaid: true,
      requiresApproval: true,
    },
    {
      name: 'Maternity Leave',
      code: 'MATERNITY',
      maxDays: 90,
      carryForward: false,
      isPaid: true,
      requiresApproval: true,
    },
    {
      name: 'Paternity Leave',
      code: 'PATERNITY',
      maxDays: 15,
      carryForward: false,
      isPaid: true,
      requiresApproval: true,
    },
  ];

  for (const leaveType of leaveTypes) {
    await prisma.leaveType.upsert({
      where: { code: leaveType.code },
      update: {},
      create: leaveType,
    });
  }

  console.log('✅ Leave types created');

  // Create default salary components
  const salaryComponents = [
    { name: 'Basic Salary', code: 'BASIC', type: 'EARNING', category: 'BASIC', isTaxable: true },
    { name: 'House Rent Allowance', code: 'HRA', type: 'EARNING', category: 'ALLOWANCE', isTaxable: true },
    { name: 'Medical Allowance', code: 'MEDICAL', type: 'EARNING', category: 'ALLOWANCE', isTaxable: true },
    { name: 'Conveyance Allowance', code: 'CONVEYANCE', type: 'EARNING', category: 'ALLOWANCE', isTaxable: true },
    { name: 'Special Allowance', code: 'SPECIAL', type: 'EARNING', category: 'ALLOWANCE', isTaxable: true },
    { name: 'Provident Fund', code: 'PF', type: 'DEDUCTION', category: 'RETIREMENT', isTaxable: false },
    { name: 'Income Tax', code: 'TAX', type: 'DEDUCTION', category: 'TAX', isTaxable: false },
  ];

  for (const component of salaryComponents) {
    await prisma.salaryComponent.upsert({
      where: { code: component.code },
      update: {},
      create: component,
    });
  }

  console.log('✅ Salary components created');

  // Create default shift
  const shift = await prisma.shift.upsert({
    where: { code: 'GENERAL' },
    update: {},
    create: {
      name: 'General Shift',
      code: 'GENERAL',
      startTime: '09:00',
      endTime: '18:00',
      gracePeriod: 15,
      breakDuration: 60,
      description: 'Standard office hours',
      isActive: true,
    },
  });

  console.log('✅ Shift created');

  // Create permissions
  const permissions = [
    // Department permissions
    { name: 'Create Department', resource: 'department', action: 'create' },
    { name: 'Read Department', resource: 'department', action: 'read' },
    { name: 'Update Department', resource: 'department', action: 'update' },
    { name: 'Delete Department', resource: 'department', action: 'delete' },
    // Designation permissions
    { name: 'Create Designation', resource: 'designation', action: 'create' },
    { name: 'Read Designation', resource: 'designation', action: 'read' },
    { name: 'Update Designation', resource: 'designation', action: 'update' },
    { name: 'Delete Designation', resource: 'designation', action: 'delete' },
    // Organization permissions
    { name: 'Read Organization', resource: 'organization', action: 'read' },
    // Employee permissions
    { name: 'Create Employee', resource: 'employee', action: 'create' },
    { name: 'Read Employee', resource: 'employee', action: 'read' },
    { name: 'Update Employee', resource: 'employee', action: 'update' },
    { name: 'Delete Employee', resource: 'employee', action: 'delete' },
    // Attendance permissions
    { name: 'Create Attendance', resource: 'attendance', action: 'create' },
    { name: 'Read Attendance', resource: 'attendance', action: 'read' },
    { name: 'Update Attendance', resource: 'attendance', action: 'update' },
    // Leave permissions
    { name: 'Create Leave', resource: 'leave', action: 'create' },
    { name: 'Read Leave', resource: 'leave', action: 'read' },
    { name: 'Update Leave', resource: 'leave', action: 'update' },
    { name: 'Delete Leave', resource: 'leave', action: 'delete' },
    { name: 'Approve Leave', resource: 'leave', action: 'approve' },
    // Leave Type permissions
    { name: 'Create Leave Type', resource: 'leave-type', action: 'create' },
    { name: 'Read Leave Type', resource: 'leave-type', action: 'read' },
    { name: 'Update Leave Type', resource: 'leave-type', action: 'update' },
    { name: 'Delete Leave Type', resource: 'leave-type', action: 'delete' },
    // Holiday permissions
    { name: 'Create Holiday', resource: 'holiday', action: 'create' },
    { name: 'Read Holiday', resource: 'holiday', action: 'read' },
    { name: 'Update Holiday', resource: 'holiday', action: 'update' },
    { name: 'Delete Holiday', resource: 'holiday', action: 'delete' },
    // Shift permissions
    { name: 'Create Shift', resource: 'shift', action: 'create' },
    { name: 'Read Shift', resource: 'shift', action: 'read' },
    { name: 'Update Shift', resource: 'shift', action: 'update' },
    { name: 'Delete Shift', resource: 'shift', action: 'delete' },
    // Payroll permissions
    { name: 'Create Payroll', resource: 'payroll', action: 'create' },
    { name: 'Read Payroll', resource: 'payroll', action: 'read' },
    // Salary Component permissions
    { name: 'Create Salary Component', resource: 'salary-component', action: 'create' },
    { name: 'Read Salary Component', resource: 'salary-component', action: 'read' },
    { name: 'Update Salary Component', resource: 'salary-component', action: 'update' },
    { name: 'Delete Salary Component', resource: 'salary-component', action: 'delete' },
    // Loan permissions
    { name: 'Create Loan', resource: 'loan', action: 'create' },
    { name: 'Read Loan', resource: 'loan', action: 'read' },
    { name: 'Update Loan', resource: 'loan', action: 'update' },
    { name: 'Approve Loan', resource: 'loan', action: 'approve' },
    // Dashboard permissions
    { name: 'Read Dashboard', resource: 'dashboard', action: 'read' },
  ];

  const createdPermissions = [];
  for (const perm of permissions) {
    const permission = await prisma.permission.upsert({
      where: {
        name: perm.name,
      },
      update: {},
      create: perm,
    });
    createdPermissions.push(permission);
  }

  console.log('✅ Permissions created');

  // Assign all permissions to ADMIN role
  for (const permission of createdPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log('✅ Permissions assigned to ADMIN role');

  // Assign basic permissions to HR role
  const hrPermissions = createdPermissions.filter(
    (p) =>
      p.resource === 'department' ||
      p.resource === 'designation' ||
      p.resource === 'employee' ||
      p.resource === 'attendance' ||
      p.resource === 'leave' ||
      p.resource === 'leave-type' ||
      p.resource === 'holiday' ||
      p.resource === 'shift' ||
      p.resource === 'dashboard' ||
      (p.resource === 'payroll' && p.action === 'read'),
  );
  for (const permission of hrPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: hrRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: hrRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log('✅ Permissions assigned to HR role');

  // Assign basic permissions to MANAGER role
  const managerPermissions = createdPermissions.filter(
    (p) =>
      (p.resource === 'employee' && p.action === 'read') ||
      (p.resource === 'attendance' && (p.action === 'read' || p.action === 'create')) ||
      (p.resource === 'leave' && (p.action === 'read' || p.action === 'approve')) ||
      (p.resource === 'dashboard' && p.action === 'read'),
  );
  for (const permission of managerPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: managerRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: managerRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log('✅ Permissions assigned to MANAGER role');

  // Assign basic permissions to EMPLOYEE role
  const employeePermissions = createdPermissions.filter(
    (p) =>
      (p.resource === 'attendance' && p.action === 'create') ||
      (p.resource === 'leave' && (p.action === 'create' || p.action === 'read')) ||
      (p.resource === 'leave-type' && p.action === 'read'),
  );
  for (const permission of employeePermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: employeeRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: employeeRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log('✅ Permissions assigned to EMPLOYEE role');

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

