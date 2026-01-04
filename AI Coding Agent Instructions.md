# AI Coding Agent Instructions
## Complete HRMS System Build Guide

**IMPORTANT:** This document contains detailed step-by-step instructions for building a complete HRMS system in 5 stages. Follow each stage sequentially. Each stage builds upon the previous one.

---

# STAGE 1: CORE HRMS FOUNDATION (Months 1-6)

## Overview
Build a fully functional HRMS for 100 employees with 10 core modules, web interface, mobile apps, and basic infrastructure.

---

## STAGE 1.1: PROJECT SETUP & INFRASTRUCTURE

### Task 1.1.1: Initialize Project Structure

**Prompt to AI Agent:**
```
Create a monorepo project structure for an HRMS system with the following requirements:

Technology Stack:
- Backend: Node.js with NestJS framework
- Frontend: React 18 with TypeScript
- Mobile: React Native with TypeScript
- Database: PostgreSQL 15
- Cache: Redis
- ORM: Prisma
- API: RESTful APIs
- Authentication: JWT
- Package Manager: pnpm

Create the following folder structure:
```
hrms-system/
├── apps/
│   ├── backend/          # NestJS backend
│   ├── web/              # React web frontend
│   └── mobile/           # React Native mobile app
├── packages/
│   ├── shared/           # Shared types and utilities
│   ├── ui-components/    # Shared UI components
│   └── config/           # Shared configuration
├── infrastructure/
│   ├── docker/           # Docker configurations
│   └── kubernetes/       # K8s configurations
├── docs/                 # Documentation
├── .github/              # GitHub Actions
├── package.json
├── pnpm-workspace.yaml
├── turbo.json           # Turborepo config
└── README.md
```

Initialize with:
1. NestJS backend with proper module structure
2. React app with Vite
3. React Native project with Expo
4. Shared TypeScript configuration
5. ESLint and Prettier setup
6. Git repository with proper .gitignore
7. Environment variable templates (.env.example)
8. Docker Compose for local development

Generate all necessary configuration files and a comprehensive README.
```

### Task 1.1.2: Database Schema Design

**Prompt to AI Agent:**
```
Create a complete PostgreSQL database schema using Prisma ORM for an HRMS system.

Requirements:
1. Use Prisma Schema Language
2. Include all necessary relations
3. Add proper indexes for performance
4. Include timestamps (createdAt, updatedAt)
5. Add soft delete support (deletedAt)
6. Use UUID for primary keys

Create schemas for these entities:

**User Management:**
- User (authentication)
- Role (RBAC)
- Permission
- UserRole
- RolePermission

**Organization Structure:**
- Company
- Department
- Designation
- EmployeeType (permanent, contract, intern)

**Employee Management:**
- Employee (core employee data)
- EmployeeContact
- EmployeeAddress
- EmployeeDocument
- EmployeeEducation
- EmployeeExperience
- EmployeeBankDetails
- EmergencyContact

**Attendance:**
- AttendanceRecord
- Shift
- EmployeeShift
- AttendancePolicy
- AttendanceException

**Leave Management:**
- LeaveType
- LeavePolicy
- LeaveBalance
- LeaveRequest
- LeaveApproval
- Holiday

**Payroll:**
- SalaryStructure
- SalaryComponent (basic, allowances, deductions)
- EmployeeSalary
- PayrollCycle
- Payslip
- TaxSlab
- Loan
- LoanInstallment

**Performance:**
- PerformanceReview
- PerformanceGoal
- PerformanceFeedback
- PerformanceRating

**Recruitment:**
- JobPosting
- JobApplication
- Candidate
- Interview
- InterviewFeedback
- OfferLetter

**Training:**
- TrainingCourse
- TrainingSession
- TrainingAttendance
- EmployeeCertification

**Benefits:**
- BenefitType
- EmployeeBenefit
- Claim
- ClaimApproval

**Audit:**
- AuditLog (track all changes)
- LoginHistory

Include proper enums for:
- EmploymentStatus (active, resigned, terminated)
- AttendanceStatus (present, absent, leave, half-day)
- LeaveStatus (pending, approved, rejected)
- Gender
- MaritalStatus
- PayrollStatus

Generate the complete schema.prisma file with all relationships and constraints.
```

### Task 1.1.3: Docker Development Environment

**Prompt to AI Agent:**
```
Create a complete Docker development environment for the HRMS system.

Create docker-compose.yml with:
1. PostgreSQL 15 container
   - With initialization scripts
   - Proper volume mapping
   - Health checks

2. Redis container
   - With persistence
   - Health checks

3. Backend container (NestJS)
   - Hot reload enabled
   - Environment variables
   - Volume mapping
   - Depends on PostgreSQL and Redis

4. Frontend container (React)
   - Hot reload enabled
   - Proxy to backend

5. Adminer (database management UI)

6. Redis Commander (Redis management UI)

Also create:
- Dockerfile for backend (multi-stage build for production)
- Dockerfile for frontend
- .dockerignore files
- Environment variable files (.env.example)
- README for Docker setup

Include scripts for:
- Starting all services
- Running database migrations
- Seeding initial data
- Stopping services
- Viewing logs
```

---

## STAGE 1.2: BACKEND CORE SERVICES

### Task 1.2.1: Authentication & Authorization Module

**Prompt to AI Agent:**
```
Build a complete authentication and authorization module in NestJS.

Requirements:

**Features:**
1. User registration
2. User login (email/password)
3. JWT token generation
4. Refresh token mechanism
5. Password reset flow
6. Email verification
7. Role-based access control (RBAC)
8. Permission-based access control

**Endpoints to create:**
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
GET    /api/auth/me

**Implementation:**
1. Create AuthModule with:
   - AuthService
   - AuthController
   - JwtStrategy
   - LocalStrategy
   - Guards (JwtAuthGuard, RolesGuard, PermissionsGuard)

2. Use bcrypt for password hashing

3. JWT configuration:
   - Access token: 15 minutes
   - Refresh token: 7 days

4. Create decorators:
   - @Roles(...roles)
   - @Permissions(...permissions)
   - @CurrentUser()

5. Implement password policies:
   - Minimum 8 characters
   - At least 1 uppercase, 1 lowercase, 1 number
   - Password history (don't reuse last 5 passwords)

6. Add rate limiting for login attempts (5 attempts per 15 minutes)

7. Log all authentication events to AuditLog

8. Send emails for:
   - Registration verification
   - Password reset
   - Login from new device

Generate complete code with proper error handling, validation, and tests.
```

### Task 1.2.2: Employee Management Module

**Prompt to AI Agent:**
```
Build a complete Employee Management module in NestJS.

**Endpoints:**
GET    /api/employees              # List all employees (with pagination, filters, search)
GET    /api/employees/:id          # Get employee details
POST   /api/employees              # Create new employee
PUT    /api/employees/:id          # Update employee
DELETE /api/employees/:id          # Soft delete employee
GET    /api/employees/:id/documents # Get employee documents
POST   /api/employees/:id/documents # Upload document
GET    /api/employees/directory    # Employee directory (search by name, dept, designation)
GET    /api/employees/hierarchy    # Organization hierarchy
POST   /api/employees/:id/photo    # Upload employee photo

**Features:**
1. CRUD operations for employees
2. File upload (documents, photos)
   - Store in S3-compatible storage (MinIO for local, AWS S3 for prod)
   - Validate file types (PDF, JPG, PNG)
   - Max file size: 5MB
3. Search functionality (full-text search)
4. Advanced filtering (by department, designation, status)
5. Pagination (limit, offset)
6. Sorting
7. Export to Excel/CSV
8. Bulk operations (import from Excel)

**Validation:**
- Email must be unique
- Phone number must be valid
- CNIC/National ID must be valid format
- Employee code must be auto-generated (EMP-0001, EMP-0002, etc.)
- Joining date cannot be in future

**Business Logic:**
- When creating employee, automatically:
  - Create user account
  - Send welcome email
  - Create default leave balance
  - Assign default shift
  - Create salary structure if provided

**Security:**
- Only HR and Admin can create/update/delete
- Employees can view their own data
- Managers can view their team's data
- Sensitive fields (salary, documents) have additional permission checks

**Response Format:**
```json
{
  "data": {
    "id": "uuid",
    "employeeCode": "EMP-0001",
    "firstName": "Ahmed",
    "lastName": "Khan",
    "email": "ahmed@company.com",
    "phone": "+92-300-1234567",
    "cnic": "12345-1234567-1",
    "department": {
      "id": "uuid",
      "name": "Engineering"
    },
    "designation": {
      "id": "uuid",
      "title": "Senior Software Engineer"
    },
    "manager": {
      "id": "uuid",
      "name": "Manager Name"
    },
    "joiningDate": "2024-01-15",
    "employmentType": "PERMANENT",
    "status": "ACTIVE"
  },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

Generate complete code with services, controllers, DTOs, validation, error handling, and tests.
```

### Task 1.2.3: Department & Organization Module

**Prompt to AI Agent:**
```
Build Department and Organization structure management module.

**Endpoints:**
# Departments
GET    /api/departments
GET    /api/departments/:id
POST   /api/departments
PUT    /api/departments/:id
DELETE /api/departments/:id
GET    /api/departments/:id/employees

# Designations
GET    /api/designations
GET    /api/designations/:id
POST   /api/designations
PUT    /api/designations/:id
DELETE /api/designations/:id

# Organization Hierarchy
GET    /api/organization/hierarchy      # Tree structure
GET    /api/organization/chart          # Org chart data

**Features:**
1. Department Management
   - Nested departments (parent-child relationship)
   - Department head assignment
   - Employee count per department
   - Department budget (optional)

2. Designation Management
   - Designation levels (Junior, Mid, Senior, Lead, Manager)
   - Min/max salary range per designation
   - Required experience

3. Organization Hierarchy
   - Build tree structure (CEO → Managers → Employees)
   - Support matrix reporting (employee can have multiple managers)
   - Export org chart

**Response Format for Hierarchy:**
```json
{
  "data": {
    "id": "ceo-uuid",
    "name": "CEO Name",
    "designation": "Chief Executive Officer",
    "photo": "url",
    "children": [
      {
        "id": "cto-uuid",
        "name": "CTO Name",
        "designation": "Chief Technology Officer",
        "children": [
          {
            "id": "emp-uuid",
            "name": "Employee Name",
            "designation": "Senior Engineer",
            "children": []
          }
        ]
      }
    ]
  }
}
```

Generate complete implementation with proper validation and error handling.
```

### Task 1.2.4: Attendance Management Module

**Prompt to AI Agent:**
```
Build a complete Attendance Management module.

**Endpoints:**
# Attendance
POST   /api/attendance/clock-in        # Clock in
POST   /api/attendance/clock-out       # Clock out
GET    /api/attendance/today           # Today's attendance
GET    /api/attendance/history         # Attendance history (with filters)
GET    /api/attendance/summary/:month  # Monthly summary
POST   /api/attendance/manual-entry    # Manual attendance (admin only)
PUT    /api/attendance/:id/correction  # Attendance correction request

# Shifts
GET    /api/shifts
POST   /api/shifts
PUT    /api/shifts/:id
DELETE /api/shifts/:id
POST   /api/shifts/assign              # Assign shift to employees

# Reports
GET    /api/attendance/reports/daily
GET    /api/attendance/reports/monthly
GET    /api/attendance/reports/late-arrivals
GET    /api/attendance/reports/early-departures
GET    /api/attendance/reports/absent

**Features:**
1. Clock In/Out
   - Record timestamp
   - Optional location (GPS coordinates)
   - Optional photo capture
   - Device information
   - IP address

2. Shift Management
   - Multiple shift types (General, Morning, Evening, Night)
   - Shift timing (start time, end time, grace period, break time)
   - Shift rotation
   - Assign employees to shifts

3. Attendance Calculation
   - Auto-calculate: Present, Absent, Late, Half-Day
   - Grace period (e.g., 15 minutes late allowed)
   - Break time deduction
   - Overtime calculation

4. Attendance Policies
   - Minimum work hours per day
   - Maximum early departure time
   - Late arrival penalty
   - Absent marking rules

5. Geofencing (Optional)
   - Define office location
   - Clock in only if within X meters of office

6. Attendance Dashboard
   - Today's attendance status
   - Present/Absent count
   - Late arrivals
   - Early departures
   - On leave

**Business Rules:**
- Clock in: First entry of the day
- Clock out: Last entry of the day
- Multiple clock in/out allowed (track all)
- If forget to clock out, mark as absent or use shift end time
- Auto clock-out at midnight if missed
- Attendance can be edited by HR within 7 days

**Response Format:**
```json
{
  "data": {
    "id": "uuid",
    "employeeId": "uuid",
    "date": "2024-01-15",
    "clockIn": "2024-01-15T09:00:00Z",
    "clockOut": "2024-01-15T18:00:00Z",
    "workHours": "09:00",
    "status": "PRESENT",
    "isLate": false,
    "overtimeHours": "00:30",
    "location": {
      "latitude": 24.8607,
      "longitude": 67.0011
    }
  }
}
```

Generate complete implementation with services, controllers, DTOs, validation, and tests.
```

### Task 1.2.5: Leave Management Module

**Prompt to AI Agent:**
```
Build a complete Leave Management module with approval workflow.

**Endpoints:**
# Leave Types
GET    /api/leave-types
POST   /api/leave-types                # Admin only
PUT    /api/leave-types/:id
DELETE /api/leave-types/:id

# Leave Requests
GET    /api/leaves                     # My leaves
GET    /api/leaves/team                # Team leaves (for managers)
GET    /api/leaves/pending-approvals  # Leaves pending my approval
POST   /api/leaves                     # Apply for leave
GET    /api/leaves/:id
PUT    /api/leaves/:id                 # Update leave (before approval)
DELETE /api/leaves/:id                 # Cancel leave
POST   /api/leaves/:id/approve         # Approve leave
POST   /api/leaves/:id/reject          # Reject leave

# Leave Balance
GET    /api/leaves/balance             # My leave balance
GET    /api/leaves/balance/:employeeId # Employee's leave balance

# Holidays
GET    /api/holidays
POST   /api/holidays                   # Admin only

**Features:**
1. Leave Types
   - Annual Leave (15-30 days per year)
   - Sick Leave (10 days per year)
   - Casual Leave (10 days per year)
   - Unpaid Leave
   - Maternity Leave (90 days)
   - Paternity Leave (15 days)
   - Custom leave types

2. Leave Application
   - Start date, end date
   - Half-day leave support
   - Reason for leave
   - Attachment support (medical certificate)
   - Emergency leave (can apply after taking leave)

3. Leave Balance
   - Auto-calculate based on joining date
   - Carry forward rules (e.g., max 5 days can carry forward)
   - Encashment (convert unused leaves to cash)
   - Pro-rated for mid-year joiners

4. Approval Workflow
   - Multi-level approval (Manager → HR → Admin)
   - Auto-approval for certain leave types
   - Configurable approval chain
   - Email notifications

5. Leave Policy Rules
   - Maximum consecutive leave days
   - Minimum days notice required
   - Block dates (e.g., month-end leave not allowed)
   - Team leave limit (max X people on leave same day)

6. Holiday Management
   - Public holidays
   - Optional holidays
   - Regional holidays
   - Auto-mark holidays in attendance

**Business Logic:**
- Check leave balance before approval
- Deduct from balance on approval
- Mark as absent in attendance if rejected
- Send email notifications (apply, approve, reject)
- Check team availability before auto-approval
- Block overlapping leaves

**Response Format:**
```json
{
  "data": {
    "id": "uuid",
    "employeeId": "uuid",
    "leaveType": {
      "id": "uuid",
      "name": "Annual Leave"
    },
    "startDate": "2024-02-01",
    "endDate": "2024-02-05",
    "totalDays": 5,
    "reason": "Family vacation",
    "status": "PENDING",
    "appliedDate": "2024-01-20",
    "approvals": [
      {
        "approverName": "Manager Name",
        "status": "PENDING",
        "level": 1
      }
    ]
  },
  "balance": {
    "annual": 15,
    "sick": 10,
    "casual": 8
  }
}
```

Generate complete implementation with approval workflow, email notifications, and tests.
```

### Task 1.2.6: Payroll Management Module

**Prompt to AI Agent:**
```
Build a complete Payroll Management module.

**Endpoints:**
# Salary Structure
GET    /api/payroll/salary-structures
POST   /api/payroll/salary-structures
GET    /api/payroll/salary-structures/:id
PUT    /api/payroll/salary-structures/:id

# Salary Components
GET    /api/payroll/components         # List all components (basic, allowances, deductions)
POST   /api/payroll/components
PUT    /api/payroll/components/:id

# Payroll Processing
POST   /api/payroll/process/:month     # Process payroll for a month
GET    /api/payroll/cycles             # List payroll cycles
GET    /api/payroll/cycles/:id         # Get cycle details
POST   /api/payroll/cycles/:id/approve # Approve payroll
POST   /api/payroll/cycles/:id/disburse # Disburse salaries

# Payslips
GET    /api/payroll/payslips           # My payslips
GET    /api/payroll/payslips/:id       # Get specific payslip
GET    /api/payroll/payslips/:id/pdf   # Download PDF
GET    /api/payroll/payslips/:id/email # Email payslip

# Loans
GET    /api/payroll/loans              # My loans
POST   /api/payroll/loans              # Apply for loan
GET    /api/payroll/loans/:id/schedule # Installment schedule

**Features:**

1. Salary Structure
   Components:
   - Basic Salary (40-50% of total)
   - House Rent Allowance (HRA)
   - Conveyance Allowance
   - Medical Allowance
   - Special Allowance
   - Provident Fund (company + employee contribution)
   - Professional Tax
   - Income Tax (TDS)
   - Other deductions (loans, advances)

2. Salary Calculation Formula:
   ```
   Gross Salary = Basic + HRA + Allowances
   Total Deductions = PF + Tax + Loans + Other
   Net Salary = Gross Salary - Total Deductions
   ```

3. Payroll Processing
   - Select month
   - Auto-fetch: Attendance, leaves, overtime, loans
   - Calculate salary for each employee
   - Apply attendance deductions (per day salary * absent days)
   - Apply late deductions
   - Add overtime pay
   - Deduct loan installments
   - Calculate tax (based on tax slabs)
   - Generate payslips

4. Attendance Integration
   - Fetch attendance for the month
   - Calculate: Present days, Absent days, Leave days, Holidays
   - Per day salary = Monthly Salary / Total working days
   - Deduction = Per day salary × Absent days

5. Tax Calculation (Pakistan Tax Slabs - adjust as needed)
   ```
   Annual Income (PKR)     Tax Rate
   0 - 600,000            0%
   600,001 - 1,200,000    5%
   1,200,001 - 2,400,000  15%
   2,400,001 - 4,800,000  25%
   Above 4,800,000        35%
   ```

6. Payslip Generation
   - PDF format
   - Company letterhead
   - All salary components breakdown
   - Tax calculation details
   - YTD (Year to Date) totals
   - Bank transfer details

7. Salary Disbursement
   - Export to bank format (CSV/Excel)
   - Bulk transfer to employee bank accounts
   - Mark as paid

8. Loan Management
   - Employee can apply for loan
   - Manager approval required
   - Auto-deduct monthly installment
   - Interest calculation (optional)
   - Early repayment option

**Business Rules:**
- Payroll can be processed only once per month
- Payroll cannot be edited after disbursement
- Corrections require reversal and reprocessing
- Payslips sent via email automatically
- Salary hold for employees on notice period (optional)

**Response Format - Payslip:**
```json
{
  "data": {
    "id": "uuid",
    "employeeId": "uuid",
    "employeeName": "Ahmed Khan",
    "employeeCode": "EMP-0001",
    "designation": "Senior Engineer",
    "department": "Engineering",
    "month": "2024-01",
    "paymentDate": "2024-01-31",
    "workingDays": 22,
    "presentDays": 21,
    "absentDays": 1,
    "paidDays": 21,
    
    "earnings": {
      "basic": 50000,
      "hra": 20000,
      "conveyance": 5000,
      "medical": 5000,
      "special": 10000,
      "total": 90000
    },
    
    "deductions": {
      "providentFund": 6000,
      "tax": 5000,
      "loan": 2000,
      "absent": 4090.91,
      "total": 17090.91
    },
    
    "netSalary": 72909.09,
    
    "bankDetails": {
      "accountName": "Ahmed Khan",
      "accountNumber": "1234567890",
      "bankName": "Bank Name",
      "ifscCode": "BANK0001234"
    }
  }
}
```

Generate complete implementation with PDF generation (use puppeteer or pdfmake), email sending, and tests.
```

---

## STAGE 1.3: FRONTEND DEVELOPMENT

### Task 1.3.1: Frontend Setup & Architecture

**Prompt to AI Agent:**
```
Set up a React frontend application with TypeScript for the HRMS system.

**Requirements:**

1. Technology Stack:
   - React 18
   - TypeScript
   - Vite (build tool)
   - React Router v6 (routing)
   - TanStack Query (data fetching)
   - Zustand (state management)
   - Axios (API client)
   - Tailwind CSS (styling)
   - Shadcn/ui (UI components)
   - React Hook Form (form handling)
   - Zod (validation)
   - Recharts (charts)
   - Date-fns (date manipulation)

2. Folder Structure:
```
web/
├── src/
│   ├── assets/          # Images, fonts, etc.
│   ├── components/      # Reusable components
│   │   ├── ui/          # Basic UI components
│   │   ├── forms/       # Form components
│   │   ├── layouts/     # Layout components
│   │   └── features/    # Feature-specific components
│   ├── pages/           # Page components
│   ├── hooks/           # Custom hooks
│   ├── services/        # API services
│   ├── stores/          # Zustand stores
│   ├── types/           # TypeScript types
│   ├── utils/           # Utility functions
│   ├── constants/       # Constants
│   ├── routes/          # Route definitions
│   ├── App.tsx
│   └── main.tsx
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

3. Core Setup:
   - Axios instance with interceptors (auth token, error handling)
   - TanStack Query setup with devtools
   - React Router setup with protected routes
   - Auth context/store
   - Error boundary
   - Loading states
   - Toast notifications
   - Theme setup (light/dark mode)

4. Create these base files:

**src/services/api.ts** - Axios instance
**src/services/authService.ts** - Auth API calls
**src/stores/authStore.ts** - Auth state management
**src/types/models.ts** - TypeScript interfaces for all models
**src/routes/index.tsx** - Route configuration
**src/components/layouts/AuthLayout.tsx** - Login/signup layout
**src/components/layouts/DashboardLayout.tsx** - Main app layout with sidebar
**src/utils/validators.ts** - Common validators

5. Implement Authentication Flow:
   - Login page
   - Signup page
   - Forgot password page
   - Protected route wrapper
   - Token refresh logic
   - Auto logout on token expiry

Generate all necessary files with proper TypeScript types, error handling, and loading states.
```

### Task 1.3.2: Dashboard & Analytics UI

**Prompt to AI Agent:**
```
Build the main dashboard and analytics UI for the HRMS system.

**Pages to Create:**

1. **Dashboard Home** (`/dashboard`)
   Display:
   - Welcome message with user name
   - Key metrics cards:
     * Total Employees (with trend)
     * Present Today
     * On Leave
     * Absent
   - Quick actions (Apply Leave, Clock In/Out, View Payslip)
   - Attendance chart (last 7 days)
   - Upcoming holidays (next 3)
   - Recent activities/notifications
   - Birthday reminders (today and this week)

2. **HR Analytics Dashboard** (`/analytics`)
   Display:
   - Headcount by department (bar chart)
   - Attendance trends (line chart - last 30 days)
   - Leave trends (line chart)
   - Gender distribution (pie chart)
   - Age distribution (bar chart)
   - Department-wise average salary (bar chart)
   - Attrition rate (last 12 months)
   - Recruitment metrics (time to hire, applications per job)
   - Filters: Date range, department, designation

**Components to Create:**

1. **MetricCard Component**
   - Display metric value
   - Trend indicator (up/down arrow with percentage)
   - Icon
   - Color coding

2. **Charts:**
   - LineChart (attendance trends)
   - BarChart (headcount by department)
   - PieChart (gender distribution)
   - AreaChart (leave trends)

3. **QuickActions Component**
   - Button grid for common actions
   - Icons and labels
   - Click handlers

4. **NotificationsList Component**
   - List recent activities
   - Time ago format
   - Read/unread status

5. **UpcomingHolidays Component**
   - Card list of holidays
   - Date, day, holiday name

**API Integration:**
- GET /api/dashboard/metrics
- GET /api/dashboard/attendance-trends
- GET /api/dashboard/notifications
- GET /api/holidays/upcoming

**UI Requirements:**
- Responsive design (mobile, tablet, desktop)
- Loading skeletons
- Error states
- Empty states (no data)
- Data refresh button
- Export to PDF/Excel functionality

**Code Structure:**
```
pages/
├── Dashboard.tsx
└── Analytics.tsx

components/
├── dashboard/
│   ├── MetricCard.tsx
│   ├── AttendanceChart.tsx
│   ├── QuickActions.tsx
│   ├── NotificationsList.tsx
│   └── UpcomingHolidays.tsx
└── charts/
    ├── LineChart.tsx
    ├── BarChart.tsx
    ├── PieChart.tsx
    └── AreaChart.tsx
```

Generate all components with proper TypeScript types, loading states, error handling, and responsive design.
```

### Task 1.3.3: Employee Management UI

**Prompt to AI Agent:**
```
Build complete Employee Management UI with CRUD operations.

**Pages to Create:**

1. **Employee List** (`/employees`)
   Features:
   - Data table with columns:
     * Photo
     * Employee Code
     * Name
     * Email
     * Department
     * Designation
     * Joining Date
     * Status
     * Actions (View, Edit, Delete)
   - Search by name, email, employee code
   - Filters: Department, Designation, Status, Employment Type
   - Sorting: By name, joining date, department
   - Pagination (20 per page)
   - Bulk actions: Export, Delete
   - Add New Employee button

2. **Employee Details** (`/employees/:id`)
   Tabs:
   - Overview (personal info, contact, address)
   - Employment (department, designation, manager, salary)
   - Documents (uploaded documents with download/delete)
   - Attendance (monthly attendance summary)
   - Leave (leave balance, history)
   - Payroll (salary structure, payslips)
   - Performance (reviews, goals)

3. **Add/Edit Employee** (`/employees/new`, `/employees/:id/edit`)
   Multi-step form:
   - Step 1: Personal Information
     * First Name, Last Name
     * Email, Phone
     * Date of Birth, Gender
     * Marital Status
     * CNIC/National ID
     * Photo upload
   
   - Step 2: Contact & Address
     * Present Address
     * Permanent Address
     * Emergency Contact (name, relation, phone)
   
   - Step 3: Employment Details
     * Employee Code (auto-generated)
     * Department, Designation
     * Employment Type
     * Joining Date
     * Manager
     * Work Location
   
   - Step 4: Salary & Bank
     * Salary Structure (basic, allowances)
     * Bank Name, Account Number
     * Tax Information
   
   - Step 5: Documents
     * Resume upload
     * CNIC copy
     * Educational certificates
     * Experience letters

**Components:**

1. **EmployeeTable Component**
   - Sortable columns
   - Checkbox for bulk selection
   - Action buttons (view, edit, delete)
   - Status badges (active, resigned, terminated)
   - Pagination controls

2. **EmployeeFilters Component**
   - Filter form
   - Department dropdown
   - Designation dropdown
   - Status dropdown
   - Date range picker
   - Clear all button

3. **EmployeeForm Component**
   - Multi-step wizard
   - Form validation (Zod)
   - File upload
   - Progress indicator
   - Back/Next buttons
   - Save as draft functionality

4. **EmployeeCard Component**
   - Employee photo
   - Basic info
   - Contact buttons (email, call)
   - View details link

5. **DocumentUpload Component**
   - Drag & drop upload
   - File type validation
   - File size validation (max 5MB)
   - Progress bar
   - Preview uploaded files

**API Integration:**
- GET /api/employees (with filters, pagination)
- GET /api/employees/:id
- POST /api/employees
- PUT /api/employees/:id
- DELETE /api/employees/:id
- POST /api/employees/:id/documents

**Validation Rules:**
- Email must be valid and unique
- Phone must be valid
- CNIC must be in format: 12345-1234567-1
- Joining date cannot be future
- All required fields must be filled

Generate all pages and components with proper forms, validation, file uploads, and error handling.
```

### Task 1.3.4: Attendance Management UI

**Prompt to AI Agent:**
```
Build complete Attendance Management UI.

**Pages:**

1. **My Attendance** (`/attendance`)
   - Clock In/Out button (prominent)
   - Current status: Clocked In/Out
   - Today's work hours
   - Today's attendance status
   - This month summary:
     * Present days
     * Absent days
     * Leave days
     * Late arrivals
     * Total work hours
   - Calendar view of attendance (current month)
   - Attendance history table

2. **Team Attendance** (`/attendance/team`) - For Managers
   - Today's attendance dashboard
   - Present/Absent/Leave count
   - Late arrivals list
   - Early departures list
   - Filter by date range
   - Export attendance report

3. **Attendance Reports** (`/attendance/reports`) - For HR/Admin
   - Report types:
     * Daily attendance
     * Monthly attendance
     * Late arrivals
     * Early departures
     * Absent report
   - Filters: Date range, department, employee
   - Export to Excel

4. **Shift Management** (`/attendance/shifts`) - For HR/Admin
   - List all shifts
   - Add/Edit shifts
   - Assign employees to shifts
   - Shift timing configuration

**Components:**

1. **ClockInOut Component**
   - Large button (Clock In or Clock Out based on status)
   - Show current time
   - Show last clock in time
   - Optional: Capture location
   - Confirmation dialog

2. **AttendanceCalendar Component**
   - Calendar view (month)
   - Color coding:
     * Green - Present
     * Red - Absent
     * Yellow - Half Day
     * Blue - Leave
     * Grey - Holiday
   - Click on date to see details

3. **AttendanceTable Component**
   - Columns: Date, Clock In, Clock Out, Work Hours, Status
   - Filters and search
   - Pagination

4. **MonthSummary Component**
   - Cards showing monthly stats
   - Charts for work hours trend

5. **ShiftForm Component**
   - Shift name
   - Start time, End time
   - Grace period
   - Break time

**API Integration:**
- POST /api/attendance/clock-in
- POST /api/attendance/clock-out
- GET /api/attendance/today
- GET /api/attendance/history
- GET /api/attendance/summary/:month

**Features:**
- Real-time clock showing current time
- Location capture (if enabled)
- Push notification reminder (if forget to clock out)
- Offline support (save clock in/out locally, sync later)

Generate all components with real-time updates, geolocation integration, and proper error handling.
```

### Task 1.3.5: Leave Management UI

**Prompt to AI Agent:**
```
Build complete Leave Management UI with approval workflow.

**Pages:**

1. **My Leaves** (`/leaves`)
   - Leave balance cards (annual, sick, casual)
   - Apply Leave button
   - Leave status tabs: All, Pending, Approved, Rejected
   - Leave history table
   - Upcoming holidays

2. **Apply Leave** (`/leaves/apply`)
   Form:
   - Leave type dropdown
   - Start date
   - End date
   - Half-day toggle
   - Reason (textarea)
   - Attachment upload (medical certificate)
   - Check balance before submit
   - Show total days calculated
   - Submit button

3. **Leave Approvals** (`/leaves/approvals`) - For Managers
   - Pending approvals list
   - Employee name, leave type, dates, reason
   - Approve/Reject buttons
   - Bulk approve
   - Filter by department

4. **Team Leaves** (`/leaves/team`) - For Managers
   - Team calendar showing who's on leave
   - Team availability check
   - Export team leave report

5. **Leave Settings** (`/leaves/settings`) - For HR/Admin
   - Leave types management
   - Leave policies
   - Approval workflow configuration
   - Holiday management

**Components:**

1. **LeaveBalance Component**
   - Cards for each leave type
   - Available leaves
   - Used leaves
   - Progress bar

2. **LeaveCalendar Component**
   - Calendar view
   - Shows approved leaves
   - Color coded by leave type
   - Team view (shows all team members)

3. **LeaveApplicationForm Component**
   - Multi-step form
   - Date picker
   - Leave type selector
   - File upload for medical certificates
   - Balance check
   - Validation

4. **LeaveApprovalCard Component**
   - Employee details
   - Leave details
   - Action buttons (Approve/Reject)
   - Comment box

5. **HolidayList Component**
   - List of holidays
   - Add/Edit holiday form
   - Calendar integration

**API Integration:**
- GET /api/leaves (my leaves)
- POST /api/leaves (apply)
- GET /api/leaves/balance
- GET /api/leaves/pending-approvals
- POST /api/leaves/:id/approve
- POST /api/leaves/:id/reject
- GET /api/holidays

**Validation:**
- Start date cannot be in the past
- End date must be after start date
- Check sufficient leave balance
- Minimum notice period check

**Features:**
- Real-time balance updates
- Email notifications
- Leave overlap check
- Team availability indicator

Generate all components with form validation, file uploads, and approval workflow handling.
```

---

## STAGE 1.4: MOBILE APP DEVELOPMENT

### Task 1.4.1: Mobile App Setup (React Native)

**Prompt to AI Agent:**
```
Set up a React Native mobile app with Expo for the HRMS system.

**Requirements:**

1. Initialize Expo project with TypeScript
2. Install dependencies:
   - React Navigation
   - React Query
   - Zustand
   - Axios
   - React Native Paper (UI library)
   - React Hook Form
   - Date/Time pickers
   - Image picker
   - Location services
   - Push notifications
   - Biometric authentication

3. Folder Structure:
```
mobile/
├── src/
│   ├── components/
│   ├── screens/
│   ├── navigation/
│   ├── services/
│   ├── stores/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   └── constants/
├── assets/
├── app.json
└── package.json
```

4. Core Features:
   - Authentication screens (Login, Forgot Password)
   - Bottom tab navigation
   - Stack navigation
   - Biometric login
   - Push notifications setup
   - Offline mode with AsyncStorage
   - Camera integration
   - Location services

5. Screens to Create:
   - Login Screen
   - Dashboard Screen
   - Profile Screen
   - Attendance Screen (Clock In/Out)
   - Leave Screen (Apply, View balance)
   - Payslip Screen
   - Notifications Screen
   - Settings Screen

Generate complete mobile app setup with navigation, authentication, and core UI components.
```

### Task 1.4.2: Mobile Attendance Feature

**Prompt to AI Agent:**
```
Build attendance features for mobile app with geolocation and camera.

**Attendance Screen Features:**

1. Clock In/Out with:
   - Large button (Clock In or Clock Out)
   - Current time display
   - Status indicator
   - Location capture (GPS)
   - Optional photo capture (selfie)
   - Success/failure feedback

2. Today's Summary:
   - Clock in time
   - Clock out time
   - Total hours worked
   - Break time
   - Status (Present/Late/Half-day)

3. Monthly Calendar:
   - Calendar view with color-coded days
   - Present - Green
   - Absent - Red
   - Leave - Blue
   - Holiday - Grey

4. Attendance History:
   - List view (last 30 days)
   - Each entry shows: Date, Clock In, Clock Out, Hours, Status

**Technical Requirements:**

1. Location Services:
   - Request location permission
   - Get current coordinates
   - Check if within office geofence (optional)
   - Handle location errors (GPS off, permission denied)

2. Camera:
   - Request camera permission
   - Capture selfie
   - Compress image
   - Upload to server

3. Offline Support:
   - Save clock in/out locally if offline
   - Sync when back online
   - Show pending sync indicator

4. Push Notifications:
   - Remind to clock in (morning)
   - Remind to clock out (evening)
   - Leave approval notifications

**API Integration:**
- POST /api/attendance/clock-in (with location and photo)
- POST /api/attendance/clock-out
- GET /api/attendance/today
- GET /api/attendance/history

**UI Components:**
- ClockInOutButton
- AttendanceStatusCard
- AttendanceCalendar (react-native-calendars)
- AttendanceList

Generate complete mobile attendance feature with camera, location, and offline support.
```

---

## STAGE 1.5: DEPLOYMENT & TESTING

### Task 1.5.1: Testing Setup

**Prompt to AI Agent:**
```
Set up comprehensive testing for the HRMS system.

**Backend Testing:**

1. Unit Tests (Jest):
   - Service layer tests
   - Controller tests
   - Utility function tests
   - Test coverage: 80%+

2. Integration Tests:
   - API endpoint tests
   - Database operations
   - Authentication flow
   - File uploads

3. Create tests for:
   - Employee CRUD operations
   - Attendance clock in/out
   - Leave application and approval
   - Payroll calculation
   - Authentication (login, register, token refresh)

**Frontend Testing:**

1. Component Tests (React Testing Library):
   - Form validation
   - Button clicks
   - Conditional rendering
   - Data fetching

2. Integration Tests:
   - User flows (login, apply leave, etc.)
   - API mocking (MSW)

**Test Files to Create:**
```
backend/
├── test/
│   ├── unit/
│   │   ├── employee.service.spec.ts
│   │   ├── attendance.service.spec.ts
│   │   └── leave.service.spec.ts
│   └── integration/
│       ├── auth.e2e-spec.ts
│       ├── employee.e2e-spec.ts
│       └── attendance.e2e-spec.ts

web/
├── src/
│   ├── components/
│   │   └── __tests__/
│   └── pages/
│       └── __tests__/
```

Generate complete test suite with proper mocks, fixtures, and assertions.
```

### Task 1.5.2: Production Deployment

**Prompt to AI Agent:**
```
Set up production deployment for the HRMS system on AWS.

**Infrastructure Setup:**

1. **AWS Services to Use:**
   - EC2 or ECS (backend)
   - RDS PostgreSQL (database)
   - ElastiCache Redis (cache)
   - S3 (file storage)
   - CloudFront (CDN)
   - Route 53 (DNS)
   - ALB (load balancer)
   - ACM (SSL certificates)

2. **Kubernetes Deployment (Alternative):**
   - Create Kubernetes manifests
   - Deployment, Service, Ingress
   - Horizontal Pod Autoscaler
   - ConfigMaps and Secrets

3. **CI/CD Pipeline (GitHub Actions):**
   - Build and test on push
   - Docker image build
   - Push to Docker Hub/ECR
   - Deploy to production
   - Run migrations

4. **Environment Configuration:**
   - Development
   - Staging
   - Production

**Files to Create:**

1. **Dockerfile (Production-ready)**
   - Multi-stage build
   - Minimal image size
   - Security best practices

2. **docker-compose.prod.yml**
   - Production services
   - Resource limits
   - Health checks

3. **kubernetes/**
   - deployment.yaml
   - service.yaml
   - ingress.yaml
   - configmap.yaml
   - secrets.yaml

4. **.github/workflows/deploy.yml**
   - CI/CD pipeline
   - Automated testing
   - Deployment

5. **nginx.conf**
   - Reverse proxy configuration
   - SSL setup
   - Gzip compression
   - Caching rules

**Monitoring & Logging:**
- Set up CloudWatch (AWS)
- Application logging (Winston)
- Error tracking (Sentry)
- Performance monitoring
- Uptime monitoring

**Backup Strategy:**
- Automated database backups (daily)
- S3 file backups
- Backup retention (30 days)
- Disaster recovery plan

Generate all deployment files and CI/CD pipeline configuration.
```

---

# STAGE 1 COMPLETION CHECKLIST

After completing all tasks in Stage 1, verify:

✅ Database schema created and migrated
✅ All backend APIs working (Employee, Attendance, Leave, Payroll)
✅ Authentication and authorization working
✅ Web frontend fully functional
✅ Mobile app working (iOS and Android)
✅ File uploads working (documents, photos)
✅ Email notifications working
✅ PDF generation working (payslips)
✅ Attendance geofencing working
✅ Leave approval workflow working
✅ Payroll processing working
✅ Reports and exports working
✅ Testing complete (80%+ coverage)
✅ Documentation complete
✅ Deployed to production
✅ SSL certificates configured
✅ Monitoring and logging set up
✅ Backup strategy implemented

**Deliverables:**
- Fully functional HRMS for 100 employees
- Web application
- Mobile apps (iOS & Android)
- Admin documentation
- User guide
- API documentation
- Deployed on cloud

---

# STAGE 2: SCALABILITY & ADVANCED FEATURES (Months 7-9)

## Overview
Enhance the system to handle thousands of employees, add advanced features, and optimize performance.

---

## STAGE 2.1: DATABASE OPTIMIZATION

### Task 2.1.1: Database Performance Optimization

**Prompt to AI Agent:**
```
Optimize the PostgreSQL database for handling 5000+ employees.

**Tasks:**

1. **Indexing Strategy:**
   - Analyze slow queries using EXPLAIN
   - Add indexes on frequently queried columns:
     * employee: (email), (employeeCode), (departmentId), (status)
     * attendance: (employeeId, date), (date, status)
     * leaveRequest: (employeeId, status), (startDate, endDate)
     * payslip: (employeeId, month)
   - Composite indexes for common filter combinations
   - Partial indexes for specific conditions
   - Full-text search indexes for employee search

2. **Query Optimization:**
   - Identify N+1 query problems
   - Implement eager loading where appropriate
   - Use database views for complex queries
   - Implement query result caching

3. **Database Partitioning:**
   - Partition attendance table by month
   - Partition payslip table by year
   - Implement archival strategy for old data

4. **Connection Pooling:**
   - Configure connection pool size
   - Implement connection retry logic
   - Monitor connection usage

5. **Read Replicas:**
   - Set up read replicas
   - Route read queries to replicas
   - Route write queries to primary
   - Implement replication lag monitoring

Generate optimized database configuration and migration scripts.
```

### Task 2.1.2: Caching Strategy

**Prompt to AI Agent:**
```
Implement comprehensive caching strategy using Redis.

**Caching Layers:**

1. **API Response Caching:**
   Cache these endpoints:
   - GET /api/employees (list) - 5 minutes
   - GET /api/departments - 15 minutes
   - GET /api/designations - 15 minutes
   - GET /api/holidays - 1 hour
   - GET /api/leave-types - 1 hour

2. **Database Query Caching:**
   - Employee lookup by ID - 10 minutes
   - Department hierarchy - 30 minutes
   - Leave balance - 5 minutes
   - Attendance summary - 1 hour

3. **Session Storage:**
   - User sessions
   - JWT blacklist (for logout)
   - Rate limiting counters

4. **Cache Invalidation:**
   - Invalidate on create/update/delete
   - Implement cache tags
   - Automatic TTL expiry

**Implementation:**

1. Create CacheService:
   - get(key)
   - set(key, value, ttl)
   - del(key)
   - invalidate(pattern)

2. Cache Decorator:
   ```typescript
   @Cacheable('employees:list', 300) // 5 minutes
   async findAll() { ... }
   ```

3. Cache-Aside Pattern:
   - Check cache first
   - If miss, fetch from database
   - Store in cache
   - Return result

4. Write-Through Pattern:
   - Update database
   - Update cache
   - Return result

**Monitoring:**
- Cache hit/miss ratio
- Cache size
- Memory usage
- Key expiration stats

Generate complete caching implementation with Redis integration.
```

---

## STAGE 2.2: LOAD BALANCING & SCALING

### Task 2.2.1: Horizontal Scaling Setup

**Prompt to AI Agent:**
```
Set up horizontal scaling for the backend application.

**Tasks:**

1. **Make Application Stateless:**
   - Move sessions to Redis
   - Remove in-memory state
   - Use shared file storage (S3) instead of local filesystem
   - Implement distributed locks for critical sections

2. **Load Balancer Configuration:**
   Create nginx load balancer config:
   - Round-robin algorithm
   - Health checks
   - Sticky sessions (if needed)
   - Connection limits
   - Request timeouts

3. **Docker Swarm/Kubernetes:**
   - Create service definitions
   - Configure replicas (3-5 instances)
   - Auto-scaling rules:
     * CPU > 70% → scale up
     * CPU < 30% → scale down
     * Min replicas: 2
     * Max replicas: 10

4. **Service Discovery:**
   - Implement health check endpoints
   - Graceful shutdown
   - Zero-downtime deployments

**Load Balancer Config (nginx.conf):**
```nginx
upstream backend {
    least_conn;
    server backend1:3000 max_fails=3 fail_timeout=30s;
    server backend2:3000 max_fails=3 fail_timeout=30s;
    server backend3:3000 max_fails=3 fail_timeout=30s;
}

server {
    listen 80;
    
    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_connect_timeout 5s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

Generate complete scaling configuration with auto-scaling policies.
```

---

## STAGE 2.3: ADVANCED FEATURES

### Task 2.3.1: Advanced Analytics Dashboard

**Prompt to AI Agent:**
```
Build advanced analytics and reporting features.

**Analytics to Implement:**

1. **Workforce Analytics:**
   - Headcount trends (over time)
   - Attrition analysis:
     * Voluntary vs involuntary
     * By department
     * By tenure
     * Attrition rate formula: (Leavers / Avg Employees) * 100
   - New hires trend
   - Employee tenure distribution
   - Promotion rate
   - Internal mobility

2. **Attendance Analytics:**
   - Attendance rate by department
   - Absenteeism rate
   - Late arrival patterns
   - Overtime trends
   - Peak attendance hours (heatmap)
   - Attendance vs productivity correlation

3. **Leave Analytics:**
   - Leave utilization rate
   - Most taken leave types
   - Leave patterns (seasonal trends)
   - Department-wise leave analysis
   - Leave approval time

4. **Payroll Analytics:**
   - Payroll cost trends
   - Department-wise cost
   - Salary distribution (histogram)
   - Salary vs market comparison
   - Cost per employee
   - Payroll projections

5. **Performance Analytics:**
   - Performance distribution (bell curve)
   - Top performers
   - Low performers (need attention)
   - Performance vs tenure
   - Department-wise performance

6. **Recruitment Analytics:**
   - Time to hire
   - Cost per hire
   - Source of hire effectiveness
   - Offer acceptance rate
   - Dropout rate by stage
   - Diversity metrics

**Technical Implementation:**

1. Create Analytics Service:
   - Data aggregation queries
   - Calculate metrics
   - Cache results

2. Create Scheduled Jobs:
   - Daily metric calculation (run at midnight)
   - Weekly/monthly report generation
   - Data warehouse ETL (if needed)

3. API Endpoints:
   ```
   GET /api/analytics/workforce
   GET /api/analytics/attendance
   GET /api/analytics/leave
   GET /api/analytics/payroll
   GET /api/analytics/performance
   GET /api/analytics/recruitment
   ```

4. Frontend:
   - Interactive charts (Recharts)
   - Date range filters
   - Department/designation filters
   - Export to PDF/Excel
   - Schedule automated reports

Generate complete analytics implementation with chart components.
```

### Task 2.3.2: Custom Workflow Builder

**Prompt to AI Agent:**
```
Build a custom workflow builder for approval processes.

**Features:**

1. **Workflow Types:**
   - Leave approval
   - Loan approval
   - Expense claim approval
   - Requisition approval
   - Document approval

2. **Workflow Steps:**
   - Sequential approval (A → B → C)
   - Parallel approval (A and B simultaneously)
   - Conditional routing (if amount > X, go to CFO)
   - Auto-approval rules

3. **Workflow Configuration:**
   - Define approval levels
   - Set approvers for each level
   - Set conditions (amount thresholds, employee levels)
   - Set SLA (time limits for each step)
   - Set escalation rules (if not approved in X hours)

4. **Workflow UI:**
   - Visual workflow builder (drag-and-drop)
   - Add steps
   - Set conditions
   - Configure approvers
   - Preview workflow

5. **Workflow Engine:**
   - Process workflow instances
   - Send notifications
   - Handle approvals/rejections
   - Track workflow status
   - Escalate if delayed

**Database Schema:**
```prisma
model Workflow {
  id          String   @id @default(uuid())
  name        String
  type        WorkflowType
  steps       WorkflowStep[]
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
}

model WorkflowStep {
  id          String   @id @default(uuid())
  workflowId  String
  workflow    Workflow @relation(fields: [workflowId])
  stepNumber  Int
  stepType    StepType // APPROVAL, NOTIFICATION, CONDITION
  approvers   User[]
  condition   Json?    // Conditional logic
  slaDays     Int?
}

model WorkflowInstance {
  id          String   @id @default(uuid())
  workflowId  String
  entityType  String   // LEAVE, LOAN, EXPENSE
  entityId    String
  status      WorkflowStatus // PENDING, APPROVED, REJECTED
  currentStep Int
  history     WorkflowHistory[]
  createdAt   DateTime @default(now())
}

model WorkflowHistory {
  id          String   @id @default(uuid())
  instanceId  String
  stepNumber  Int
  actorId     String
  action      WorkflowAction // APPROVED, REJECTED, ESCALATED
  comment     String?
  timestamp   DateTime @default(now())
}
```

**API Endpoints:**
```
POST   /api/workflows          # Create workflow
GET    /api/workflows          # List workflows
GET    /api/workflows/:id      # Get workflow
PUT    /api/workflows/:id      # Update workflow
DELETE /api/workflows/:id      # Delete workflow

POST   /api/workflows/:id/start  # Start workflow instance
POST   /api/workflows/instances/:id/approve
POST   /api/workflows/instances/:id/reject
GET    /api/workflows/instances/my-pending  # My pending approvals
```

Generate complete workflow engine with visual builder UI.
```

### Task 2.3.3: Document Management System

**Prompt to AI Agent:**
```
Build a comprehensive document management system.

**Features:**

1. **Document Library:**
   - Company policies
   - HR forms
   - Templates (offer letter, experience certificate)
   - Training materials
   - Employee handbook

2. **Document Categories:**
   - Policies
   - Forms
   - Templates
   - Training
   - Certificates

3. **Document Features:**
   - Upload documents (PDF, DOC, DOCX, Excel)
   - Version control
   - Document preview
   - Search documents
   - Tag documents
   - Set access permissions
   - Track document views
   - Download history

4. **E-Signature Integration:**
   - Send documents for signature
   - Track signature status
   - Store signed documents
   - Integrate with DocuSign or similar

5. **Template Engine:**
   - Create document templates
   - Merge fields (employee name, date, etc.)
   - Generate documents from templates
   - Example: Offer letter template with {{employeeName}}, {{designation}}

**Database Schema:**
```prisma
model Document {
  id          String   @id @default(uuid())
  title       String
  description String?
  category    DocumentCategory
  fileUrl     String
  fileSize    Int
  fileType    String
  version     Int      @default(1)
  uploadedBy  String
  uploadedAt  DateTime @default(now())
  accessLevel AccessLevel // PUBLIC, EMPLOYEE, MANAGER, HR, ADMIN
  tags        String[]
  views       DocumentView[]
  downloads   DocumentDownload[]
}

model DocumentVersion {
  id          String   @id @default(uuid())
  documentId  String
  version     Int
  fileUrl     String
  changedBy   String
  changedAt   DateTime @default(now())
  changeLog   String?
}

model DocumentTemplate {
  id          String   @id @default(uuid())
  name        String
  type        TemplateType // OFFER_LETTER, EXPERIENCE_CERT, etc.
  content     String   // HTML with merge fields
  variables   Json     // List of available variables
  createdAt   DateTime @default(now())
}
```

**API Endpoints:**
```
GET    /api/documents
POST   /api/documents/upload
GET    /api/documents/:id
DELETE /api/documents/:id
GET    /api/documents/:id/download
POST   /api/documents/:id/send-for-signature

GET    /api/documents/templates
POST   /api/documents/generate-from-template
```

**Features:**
- Drag-and-drop upload
- Bulk upload
- Folder structure
- Document sharing via link
- Expiring links

Generate complete document management system with version control.
```

---

## STAGE 2.4: INTEGRATION HUB

### Task 2.4.1: Third-Party Integrations

**Prompt to AI Agent:**
```
Implement integrations with third-party services.

**Integrations:**

1. **Slack Integration:**
   - Send notifications to Slack channels
   - Leave approvals via Slack
   - Birthday reminders
   - New hire announcements
   - Daily attendance summary

   Create Slack Bot:
   - Commands:
     * /hrms-leave-balance
     * /hrms-apply-leave
     * /hrms-attendance-today
   - Slash commands
   - Interactive buttons
   - OAuth authentication

2. **Google Workspace Integration:**
   - Calendar sync (holidays, events)
   - Gmail for email sending
   - Google Drive for document storage
   - Google Sheets export
   - OAuth authentication

3. **Microsoft 365 Integration:**
   - Outlook calendar sync
   - Teams notifications
   - SharePoint document storage
   - Excel export

4. **Accounting Software Integration:**
   - Export payroll to QuickBooks
   - Export to Xero
   - Sync employee costs
   - Department-wise expenses

5. **SMS Gateway:**
   - SMS notifications (Twilio, Nexmo)
   - OTP for authentication
   - Leave approval alerts
   - Payment confirmations

**Implementation:**

1. Create IntegrationService:
   ```typescript
   interface IntegrationService {
     connect(credentials): Promise<void>
     disconnect(): Promise<void>
     sendNotification(message): Promise<void>
     syncData(data): Promise<void>
   }
   ```

2. Integration Configuration UI:
   - Enable/disable integrations
   - Configure API keys
   - Test connection
   - Sync frequency settings

3. Webhook Handlers:
   - Receive webhooks from external services
   - Process incoming events
   - Trigger actions in HRMS

**API Endpoints:**
```
GET    /api/integrations
POST   /api/integrations/:name/connect
POST   /api/integrations/:name/disconnect
POST   /api/integrations/:name/test
POST   /api/integrations/:name/sync

# Webhooks
POST   /api/webhooks/slack
POST   /api/webhooks/google
```

Generate complete integration framework with popular services.
```

---

# STAGE 2 COMPLETION CHECKLIST

✅ Database optimized (indexes, partitioning, read replicas)
✅ Caching implemented (Redis)
✅ Load balancing configured
✅ Horizontal scaling working
✅ Auto-scaling policies set
✅ Advanced analytics dashboard
✅ Custom workflow builder
✅ Document management system
✅ E-signature integration
✅ Slack integration
✅ Google Workspace integration
✅ SMS gateway integration
✅ Performance improved (2x faster)
✅ Handles 5000+ employees
✅ <2 second page loads
✅ 99.9% uptime

---

# STAGE 3: AI INTEGRATION (Months 10-14)

## Overview
Integrate AI-powered features for intelligent automation and predictive analytics.

---

## STAGE 3.1: AI INFRASTRUCTURE SETUP

### Task 3.1.1: ML Pipeline Setup

**Prompt to AI Agent:**
```
Set up Machine Learning infrastructure for HRMS AI features.

**Requirements:**

1. **ML Technology Stack:**
   - Python 3.10+
   - TensorFlow 2.x or PyTorch
   - Scikit-learn
   - Pandas, NumPy
   - Jupyter Notebooks (for experimentation)
   - MLflow (ML lifecycle management)
   - Apache Airflow (workflow orchestration)

2. **Project Structure:**
```
ml-services/
├── data/
│   ├── raw/              # Raw data from database
│   ├── processed/        # Cleaned and preprocessed
│   └── features/         # Engineered features
├── models/
│   ├── trained/          # Trained models
│   ├── evaluation/       # Model evaluation metrics
│   └── registry/         # Model versioning
├── notebooks/            # Jupyter notebooks
├── pipelines/            # Data pipelines
├── services/             # ML microservices
│   ├── resume_parser/
│   ├── face_recognition/
│   ├── attrition_predictor/
│   └── chatbot/
├── tests/
└── requirements.txt
```

3. **Data Pipeline:**
   - Extract data from PostgreSQL
   - Clean and preprocess
   - Feature engineering
   - Store in feature store
   - Train/retrain models
   - Evaluate model performance
   - Deploy model

4. **Model Serving:**
   - Create REST APIs for models
   - Use Flask or FastAPI
   - Containerize with Docker
   - Deploy on separate ML service

5. **Monitoring:**
   - Track model performance
   - Monitor prediction accuracy
   - Detect data drift
   - Alert on anomalies
   - Retrain trigger

Generate complete ML infrastructure setup with data pipelines.
```

---

## STAGE 3.2: AI-POWERED RECRUITMENT

### Task 3.2.1: Resume Parser & Screener

**Prompt to AI Agent:**
```
Build AI-powered resume parser and screening system.

**Features:**

1. **Resume Parsing:**
   - Extract information from resumes (PDF, DOC, DOCX)
   - Extract:
     * Name
     * Email, Phone
     * Education (degree, university, year)
     * Work Experience (company, title, duration, description)
     * Skills
     * Certifications
     * Languages
   
2. **AI Models:**
   - Use NLP models (spaCy, Hugging Face)
   - Named Entity Recognition (NER) for extracting entities
   - Text classification for section identification
   - Skill extraction using keyword matching + ML

3. **Resume Scoring:**
   - Score resumes against job requirements
   - Match skills (required vs. candidate skills)
   - Match experience level
   - Match education requirements
   - Calculate match score (0-100)

4. **Candidate Ranking:**
   - Rank all applicants for a job
   - Sort by match score
   - Highlight top candidates

**Implementation:**

1. **Resume Parser Service (Python):**
```python
class ResumeParser:
    def parse_resume(self, file_path):
        # Extract text from PDF/DOC
        text = extract_text(file_path)
        
        # Parse using NLP
        doc = nlp(text)
        
        # Extract entities
        name = self.extract_name(doc)
        email = self.extract_email(doc)
        phone = self.extract_phone(doc)
        education = self.extract_education(doc)
        experience = self.extract_experience(doc)
        skills = self.extract_skills(doc)
        
        return {
            "name": name,
            "email": email,
            "phone": phone,
            "education": education,
            "experience": experience,
            "skills": skills
        }
    
    def score_resume(self, resume, job_requirements):
        score = 0
        # Match skills
        skill_match = self.match_skills(resume.skills, job_requirements.skills)
        score += skill_match * 0.4  # 40% weight
        
        # Match experience
        exp_match = self.match_experience(resume.experience, job_requirements.experience)
        score += exp_match * 0.3  # 30% weight
        
        # Match education
        edu_match = self.match_education(resume.education, job_requirements.education)
        score += edu_match * 0.3  # 30% weight
        
        return score * 100  # Return 0-100 score
```

2. **API Endpoints:**
```
POST   /api/ml/parse-resume          # Upload resume for parsing
POST   /api/ml/score-resume          # Score resume against job
GET    /api/ml/rank-candidates/:jobId # Get ranked candidates
```

3. **Integration with HRMS:**
   - When candidate uploads resume, auto-parse
   - Store parsed data in database
   - Auto-calculate match score
   - Notify HR about top candidates

Generate complete resume parsing system with ML models.
```

### Task 3.2.2: AI Recruitment Chatbot

**Prompt to AI Agent:**
```
Build an AI chatbot for candidate pre-screening and FAQs.

**Features:**

1. **Chatbot Capabilities:**
   - Answer job-related FAQs
   - Pre-screen candidates (ask questions)
   - Schedule interviews
   - Update application status
   - Collect additional information

2. **Conversation Flow:**
   - Greeting
   - Identify intent
   - Ask follow-up questions
   - Provide answers
   - Collect information
   - End conversation

3. **Intents:**
   - apply_for_job
   - check_status
   - schedule_interview
   - ask_about_salary
   - ask_about_company
   - ask_about_role

4. **AI Implementation:**
   - Use OpenAI GPT-4 API
   - Prompt engineering for HR context
   - Function calling for actions
   - Context management

**Implementation:**

1. **Chatbot Service:**
```typescript
class RecruitmentChatbot {
  async chat(userId: string, message: string) {
    // Get conversation history
    const history = await this.getHistory(userId);
    
    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: this.getSystemPrompt() },
        ...history,
        { role: "user", content: message }
      ],
      functions: this.getFunctions(),
      function_call: "auto"
    });
    
    // Check if function call
    if (response.choices[0].finish_reason === "function_call") {
      const functionName = response.choices[0].message.function_call.name;
      const args = JSON.parse(response.choices[0].message.function_call.arguments);
      
      // Execute function
      const result = await this.executeFunction(functionName, args);
      
      // Return result to user
      return result;
    }
    
    // Save to history
    await this.saveHistory(userId, message, response.choices[0].message.content);
    
    return response.choices[0].message.content;
  }
  
  getSystemPrompt() {
    return `You are an AI recruitment assistant for [Company Name]. 
    You help candidates with:
    - Answering questions about job openings
    - Pre-screening candidates
    - Scheduling interviews
    - Checking application status
    
    Be professional, friendly, and concise.`;
  }
  
  getFunctions() {
    return [
      {
        name: "check_application_status",
        description: "Check the status of a job application",
        parameters: {
          type: "object",
          properties: {
            applicationId: { type: "string" }
          }
        }
      },
      {
        name: "schedule_interview",
        description: "Schedule an interview",
        parameters: {
          type: "object",
          properties: {
            candidateId: { type: "string" },
            datetime: { type: "string" }
          }
        }
      }
    ];
  }
}
```

2. **Frontend Chat Widget:**
   - Chat bubble on career page
   - Real-time messaging
   - Typing indicators
   - Message history

3. **Admin Dashboard:**
   - View all chat conversations
   - Intervene if needed
   - Mark as resolved
   - Analytics (common questions, resolution rate)

Generate complete AI chatbot with OpenAI integration.
```

---

## STAGE 3.3: AI-POWERED ATTENDANCE

### Task 3.3.1: Facial Recognition System

**Prompt to AI Agent:**
```
Implement facial recognition for touchless attendance.

**Features:**

1. **Face Detection:**
   - Detect face in image
   - Check if face is clearly visible
   - Anti-spoofing (detect photo vs real person)

2. **Face Recognition:**
   - Register employee face (enrollment)
   - Store face embeddings
   - Match face against database
   - Return matched employee

3. **Attendance Marking:**
   - Capture photo via webcam/mobile camera
   - Detect and recognize face
   - Mark attendance if match found
   - Store photo for audit

**Implementation:**

1. **Face Recognition Service (Python):**
```python
import face_recognition
import cv2

class FaceRecognitionService:
    def __init__(self):
        self.known_faces = {}  # employeeId: encoding
        self.load_known_faces()
    
    def load_known_faces(self):
        # Load all employee face encodings from database
        employees = db.query("SELECT id, face_encoding FROM employees")
        for emp in employees:
            self.known_faces[emp.id] = np.array(emp.face_encoding)
    
    def register_face(self, employee_id, image_path):
        # Load image
        image = face_recognition.load_image_file(image_path)
        
        # Get face encoding
        encodings = face_recognition.face_encodings(image)
        
        if len(encodings) == 0:
            raise Exception("No face found in image")
        
        if len(encodings) > 1:
            raise Exception("Multiple faces found")
        
        # Store encoding
        encoding = encodings[0]
        db.execute("UPDATE employees SET face_encoding = ? WHERE id = ?", 
                   (encoding.tolist(), employee_id))
        
        # Update cache
        self.known_faces[employee_id] = encoding
        
        return True
    
    def recognize_face(self, image_path):
        # Load image
        image = face_recognition.load_image_file(image_path)
        
        # Get face encoding
        encodings = face_recognition.face_encodings(image)
        
        if len(encodings) == 0:
            return None  # No face found
        
        unknown_encoding = encodings[0]
        
        # Compare with known faces
        for employee_id, known_encoding in self.known_faces.items():
            match = face_recognition.compare_faces([known_encoding], unknown_encoding, tolerance=0.6)
            if match[0]:
                return employee_id
        
        return None  # No match found
    
    def detect_liveness(self, image_path):
        # Anti-spoofing: detect if photo vs real person
        # This is simplified - use proper liveness detection in production
        image = cv2.imread(image_path)
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Check image quality metrics
        blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        if blur_score < 100:  # Too blurry, might be photo of photo
            return False
        
        return True
```

2. **API Endpoints:**
```
POST   /api/face/register          # Register employee face
POST   /api/face/recognize         # Recognize face and mark attendance
POST   /api/face/update           # Update face encoding
```

3. **Frontend:**
   - Camera access
   - Capture photo
   - Show live preview
   - Send to API for recognition
   - Show result (success/failure)

4. **Mobile App:**
   - Use camera
   - Capture selfie
   - Send to API
   - Mark attendance

**Security:**
- Face encodings encrypted in database
- Photos auto-deleted after X days
- Liveness detection to prevent photo spoofing
- Require location + face for attendance

Generate complete facial recognition system with anti-spoofing.
```

### Task 3.3.2: Attendance Anomaly Detection

**Prompt to AI Agent:**
```
Build ML model to detect attendance anomalies and fraud.

**Anomalies to Detect:**

1. **Buddy Punching:**
   - Same IP/location marking attendance for multiple employees
   - Unusual time gap between multiple clock-ins from same location

2. **Unusual Patterns:**
   - Employee always late on Mondays
   - Frequent absences after paydays
   - Pattern of half-days

3. **Fraudulent Behavior:**
   - Clock in from unusual location (far from office)
   - Clock in/out within minutes
   - Missing clock out frequently

**ML Model:**

1. **Features:**
   - Employee ID
   - Date, Day of week
   - Clock in time, Clock out time
   - Location (latitude, longitude)
   - IP address
   - Device type
   - Historical average clock in time
   - Attendance consistency score

2. **Model Training:**
   - Use Isolation Forest (anomaly detection algorithm)
   - Train on historical attendance data
   - Mark known fraud cases
   - Retrain monthly

**Implementation:**

```python
from sklearn.ensemble import IsolationForest
import pandas as pd

class AttendanceAnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(contamination=0.05, random_state=42)
        self.is_trained = False
    
    def prepare_features(self, attendance_records):
        df = pd.DataFrame(attendance_records)
        
        # Feature engineering
        df['hour'] = pd.to_datetime(df['clockIn']).dt.hour
        df['day_of_week'] = pd.to_datetime(df['date']).dt.dayofweek
        df['work_hours'] = (pd.to_datetime(df['clockOut']) - pd.to_datetime(df['clockIn'])).dt.total_seconds() / 3600
        
        # Historical features
        df['avg_clock_in_hour'] = df.groupby('employeeId')['hour'].transform('mean')
        df['std_clock_in_hour'] = df.groupby('employeeId')['hour'].transform('std')
        
        features = ['hour', 'day_of_week', 'work_hours', 'avg_clock_in_hour', 'std_clock_in_hour']
        return df[features]
    
    def train(self, historical_data):
        X = self.prepare_features(historical_data)
        self.model.fit(X)
        self.is_trained = True
    
    def detect_anomalies(self, attendance_records):
        if not self.is_trained:
            raise Exception("Model not trained")
        
        X = self.prepare_features(attendance_records)
        predictions = self.model.predict(X)
        
        # -1 = anomaly, 1 = normal
        anomalies = []
        for i, pred in enumerate(predictions):
            if pred == -1:
                anomalies.append({
                    "attendanceId": attendance_records[i]['id'],
                    "employeeId": attendance_records[i]['employeeId'],
                    "reason": self.explain_anomaly(attendance_records[i]),
                    "severity": "HIGH"
                })
        
        return anomalies
    
    def explain_anomaly(self, record):
        reasons = []
        
        # Check various conditions
        hour = pd.to_datetime(record['clockIn']).hour
        if hour < 6 or hour > 11:
            reasons.append("Unusual clock-in time")
        
        work_hours = (pd.to_datetime(record['clockOut']) - pd.to_datetime(record['clockIn'])).total_seconds() / 3600
        if work_hours < 1:
            reasons.append("Very short work duration")
        
        # Add more rules...
        
        return ", ".join(reasons) if reasons else "Pattern does not match normal behavior"
```

**API Endpoints:**
```
POST   /api/ml/train-anomaly-detector    # Train model
POST   /api/ml/detect-anomalies          # Detect anomalies
GET    /api/attendance/anomalies          # List detected anomalies
```

**Admin Dashboard:**
- List all anomalies
- Flag severity (low, medium, high)
- Action: Investigate, Mark as false positive
- Send alert to HR

Generate complete anomaly detection system with ML model.
```

---

## STAGE 3.4: PERFORMANCE & ATTRITION PREDICTION

### Task 3.4.1: Performance Prediction

**Prompt to AI Agent:**
```
Build ML model to predict employee performance.

**Features:**

1. **Predict:**
   - Next quarter performance rating
   - Identify high-potential employees
   - Identify low performers (need attention)

2. **Input Features:**
   - Historical performance ratings
   - Goal completion rate
   - Attendance record
   - Training completion
   - Tenure
   - Department
   - Designation
   - Manager rating
   - Peer feedback sentiment

3. **Model:**
   - Use Random Forest Classifier
   - Multi-class classification (High, Medium, Low performer)

**Implementation:**

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import pandas as pd

class PerformancePredictor:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.feature_names = []
    
    def prepare_features(self, employees):
        df = pd.DataFrame(employees)
        
        # Historical performance (last 4 quarters average)
        df['avg_performance'] = df['performanceHistory'].apply(lambda x: np.mean(x))
        
        # Attendance rate
        df['attendance_rate'] = df['presentDays'] / df['workingDays']
        
        # Goal completion
        df['goal_completion'] = df['completedGoals'] / df['totalGoals']
        
        # Tenure in months
        df['tenure_months'] = (pd.to_datetime('today') - pd.to_datetime(df['joiningDate'])).dt.days / 30
        
        # Training hours
        df['training_hours'] = df['trainingAttended'].apply(lambda x: sum([t['hours'] for t in x]))
        
        # Sentiment from feedback (use NLP to analyze)
        df['feedback_sentiment'] = df['feedback'].apply(lambda x: self.analyze_sentiment(x))
        
        features = ['avg_performance', 'attendance_rate', 'goal_completion', 
                   'tenure_months', 'training_hours', 'feedback_sentiment']
        
        self.feature_names = features
        return df[features]
    
    def train(self, historical_data, labels):
        X = self.prepare_features(historical_data)
        y = labels  # Performance category: HIGH, MEDIUM, LOW
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        self.model.fit(X_train, y_train)
        
        # Evaluate
        accuracy = self.model.score(X_test, y_test)
        print(f"Model Accuracy: {accuracy:.2f}")
        
        # Feature importance
        importances = self.model.feature_importances_
        for i, feat in enumerate(self.feature_names):
            print(f"{feat}: {importances[i]:.4f}")
    
    def predict(self, employees):
        X = self.prepare_features(employees)
        predictions = self.model.predict(X)
        probabilities = self.model.predict_proba(X)
        
        results = []
        for i, emp in enumerate(employees):
            results.append({
                "employeeId": emp['id'],
                "predictedPerformance": predictions[i],
                "confidence": max(probabilities[i]),
                "recommendations": self.generate_recommendations(predictions[i], emp)
            })
        
        return results
    
    def generate_recommendations(self, prediction, employee):
        recommendations = []
        
        if prediction == "HIGH":
            recommendations.append("Consider for promotion")
            recommendations.append("Assign leadership responsibilities")
        elif prediction == "LOW":
            recommendations.append("Schedule performance improvement plan")
            recommendations.append("Provide additional training")
            recommendations.append("Assign mentor")
        
        # Add more specific recommendations based on features
        if employee['attendance_rate'] < 0.9:
            recommendations.append("Address attendance issues")
        
        if employee['goal_completion'] < 0.7:
            recommendations.append("Review and adjust goals")
        
        return recommendations
```

**API Endpoints:**
```
POST   /api/ml/predict-performance      # Predict for all employees
GET    /api/ml/high-potential           # Get high-potential employees
GET    /api/ml/needs-attention          # Get employees needing attention
```

Generate complete performance prediction system.
```

### Task 3.4.2: Attrition Prediction

**Prompt to AI Agent:**
```
Build ML model to predict employee attrition (who might leave).

**Features:**

1. **Predict:**
   - Probability of leaving (0-100%)
   - When might leave (time frame)
   - Reason for potential leaving

2. **Risk Factors:**
   - Tenure (U-shaped risk: very new or very old)
   - Salary vs market rate
   - Recent performance
   - Manager changes
   - Promotion delays
   - Work-life balance indicators (overtime hours)
   - Department attrition rate
   - Training opportunities
   - Career progression

3. **Warning Signs:**
   - Sudden decrease in performance
   - Reduced engagement
   - Increased absenteeism
   - No salary increment in 2+ years
   - Applied for internal positions but rejected
   - Negative feedback
   - Low survey scores

**Implementation:**

```python
from sklearn.ensemble import GradientBoostingClassifier
import pandas as pd

class AttritionPredictor:
    def __init__(self):
        self.model = GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, random_state=42)
    
    def prepare_features(self, employees):
        df = pd.DataFrame(employees)
        
        # Tenure
        df['tenure_months'] = (pd.to_datetime('today') - pd.to_datetime(df['joiningDate'])).dt.days / 30
        
        # Salary vs market
        df['salary_ratio'] = df['currentSalary'] / df['marketSalary']
        
        # Last increment
        df['months_since_increment'] = (pd.to_datetime('today') - pd.to_datetime(df['lastIncrementDate'])).dt.days / 30
        
        # Performance trend
        df['performance_trend'] = df['recentPerformance'] - df['pastPerformance']
        
        # Promotion delay
        df['months_in_designation'] = (pd.to_datetime('today') - pd.to_datetime(df['designationChangeDate'])).dt.days / 30
        
        # Overtime hours
        df['avg_overtime_hours'] = df['overtimeHours'] / df['workingDays']
        
        # Manager changes
        df['manager_change_count'] = df['managerChangeHistory'].apply(len)
        
        # Department attrition
        dept_attrition = df.groupby('departmentId')['hasLeft'].mean()
        df['dept_attrition_rate'] = df['departmentId'].map(dept_attrition)
        
        features = ['tenure_months', 'salary_ratio', 'months_since_increment', 
                   'performance_trend', 'months_in_designation', 'avg_overtime_hours', 
                   'manager_change_count', 'dept_attrition_rate']
        
        return df[features]
    
    def train(self, historical_data, labels):
        X = self.prepare_features(historical_data)
        y = labels  # 0 = stayed, 1 = left
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        self.model.fit(X_train, y_train)
        
        # Evaluate
        accuracy = self.model.score(X_test, y_test)
        print(f"Model Accuracy: {accuracy:.2f}")
    
    def predict(self, employees):
        X = self.prepare_features(employees)
        probabilities = self.model.predict_proba(X)
        
        results = []
        for i, emp in enumerate(employees):
            attrition_prob = probabilities[i][1] * 100  # Probability of leaving
            risk_level = self.get_risk_level(attrition_prob)
            
            results.append({
                "employeeId": emp['id'],
                "employeeName": emp['name'],
                "attritionProbability": attrition_prob,
                "riskLevel": risk_level,
                "riskFactors": self.identify_risk_factors(emp, X.iloc[i]),
                "recommendations": self.generate_retention_strategies(emp, X.iloc[i])
            })
        
        return results
    
    def get_risk_level(self, probability):
        if probability > 70:
            return "CRITICAL"
        elif probability > 50:
            return "HIGH"
        elif probability > 30:
            return "MEDIUM"
        else:
            return "LOW"
    
    def identify_risk_factors(self, employee, features):
        factors = []
        
        if features['salary_ratio'] < 0.9:
            factors.append("Salary below market rate")
        
        if features['months_since_increment'] > 18:
            factors.append("No increment in 18+ months")
        
        if features['performance_trend'] < 0:
            factors.append("Declining performance")
        
        if features['avg_overtime_hours'] > 2:
            factors.append("Excessive overtime")
        
        if features['months_in_designation'] > 36:
            factors.append("No promotion in 3+ years")
        
        return factors
    
    def generate_retention_strategies(self, employee, features):
        strategies = []
        
        if features['salary_ratio'] < 0.9:
            strategies.append("Consider salary revision")
            increment_needed = (employee['marketSalary'] - employee['currentSalary']) * 1.05
            strategies.append(f"Recommended increment: {increment_needed:.2f}")
        
        if features['months_since_increment'] > 18:
            strategies.append("Schedule performance review and increment")
        
        if features['performance_trend'] < 0:
            strategies.append("Schedule one-on-one to discuss concerns")
            strategies.append("Provide mentorship or coaching")
        
        if features['avg_overtime_hours'] > 2:
            strategies.append("Review workload and redistribute tasks")
            strategies.append("Consider hiring additional team member")
        
        if features['months_in_designation'] > 36:
            strategies.append("Discuss career progression opportunities")
            strategies.append("Consider for promotion")
        
        strategies.append("Conduct stay interview to understand concerns")
        
        return strategies
```

**API Endpoints:**
```
POST   /api/ml/predict-attrition     # Predict for all employees
GET    /api/ml/attrition-risk        # Get high-risk employees
POST   /api/ml/retention-strategies  # Get strategies for employee
```

**Dashboard:**
- Attrition risk dashboard
- List high-risk employees
- Risk factors breakdown
- Recommended actions
- Track intervention outcomes

Generate complete attrition prediction system with retention strategies.
```

---

## STAGE 3.5: AI CHATBOT (Employee Self-Service)

### Task 3.5.1: HR AI Assistant

**Prompt to AI Agent:**
```
Build comprehensive AI chatbot for employee self-service.

**Features:**

1. **Capabilities:**
   - Answer HR policy questions
   - Check leave balance
   - Apply for leave
   - Download payslips
   - Check attendance
   - Submit expense claims
   - Book meeting rooms
   - Update personal information
   - Report issues

2. **Natural Language Understanding:**
   - Understand various phrasings
   - Handle typos and misspellings
   - Multilingual support (English + Urdu in Stage 4)
   - Context awareness

3. **Actions:**
   - Query database
   - Perform actions (apply leave, update info)
   - Generate reports
   - Send notifications

**Implementation:**

```typescript
import OpenAI from "openai";

class HRChatbot {
  private openai: OpenAI;
  
  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  
  async chat(userId: string, message: string) {
    // Get user context
    const user = await this.getUserContext(userId);
    
    // Get conversation history
    const history = await this.getConversationHistory(userId);
    
    // Call OpenAI with function calling
    const response = await this.openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: this.getSystemPrompt(user)
        },
        ...history,
        {
          role: "user",
          content: message
        }
      ],
      functions: this.getFunctions(),
      function_call: "auto",
      temperature: 0.7
    });
    
    const choice = response.choices[0];
    
    // Check if function call
    if (choice.finish_reason === "function_call") {
      const functionName = choice.message.function_call.name;
      const args = JSON.parse(choice.message.function_call.arguments);
      
      // Execute function
      const result = await this.executeFunction(functionName, args, userId);
      
      // Get response about the result
      const followUp = await this.openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          ...history,
          choice.message,
          {
            role: "function",
            name: functionName,
            content: JSON.stringify(result)
          }
        ]
      });
      
      const reply = followUp.choices[0].message.content;
      await this.saveMessage(userId, message, reply);
      return reply;
    }
    
    const reply = choice.message.content;
    await this.saveMessage(userId, message, reply);
    return reply;
  }
  
  getSystemPrompt(user: any) {
    return `You are an AI HR assistant for ${user.companyName}. 
    You are helping ${user.firstName} ${user.lastName} (Employee ID: ${user.employeeCode}).
    
    You can help with:
    - Answering HR policy questions
    - Checking leave balance
    - Applying for leaves
    - Viewing attendance records
    - Downloading payslips
    - Updating personal information
    - And more
    
    Be professional, helpful, and concise. Use the available functions to perform actions.
    Always confirm before taking actions like applying for leave.`;
  }
  
  getFunctions() {
    return [
      {
        name: "get_leave_balance",
        description: "Get employee's leave balance",
        parameters: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "apply_leave",
        description: "Apply for leave",
        parameters: {
          type: "object",
          properties: {
            leaveType: { type: "string", description: "Type of leave" },
            startDate: { type: "string", description: "Start date (YYYY-MM-DD)" },
            endDate: { type: "string", description: "End date (YYYY-MM-DD)" },
            reason: { type: "string", description: "Reason for leave" }
          },
          required: ["leaveType", "startDate", "endDate", "reason"]
        }
      },
      {
        name: "get_attendance",
        description: "Get attendance records",
        parameters: {
          type: "object",
          properties: {
            month: { type: "string", description: "Month (YYYY-MM)" }
          }
        }
      },
      {
        name: "get_payslip",
        description: "Get payslip",
        parameters: {
          type: "object",
          properties: {
            month: { type: "string", description: "Month (YYYY-MM)" }
          },
          required: ["month"]
        }
      },
      {
        name: "search_hr_policy",
        description: "Search HR policy documents",
        parameters: {
          type: "object",
          properties: {
            query: { type: "string", description: "Search query" }
          },
          required: ["query"]
        }
      }
    ];
  }
  
  async executeFunction(functionName: string, args: any, userId: string) {
    switch (functionName) {
      case "get_leave_balance":
        return await leaveService.getBalance(userId);
      
      case "apply_leave":
        return await leaveService.applyLeave(userId, args);
      
      case "get_attendance":
        return await attendanceService.getRecords(userId, args.month);
      
      case "get_payslip":
        return await payrollService.getPayslip(userId, args.month);
      
      case "search_hr_policy":
        return await documentService.search(args.query);
      
      default:
        throw new Error(`Unknown function: ${functionName}`);
    }
  }
}
```

**API Endpoints:**
```
POST   /api/chatbot/message     # Send message
GET    /api/chatbot/history     # Get conversation history
DELETE /api/chatbot/history     # Clear history
```

**Frontend Widget:**
- Chat bubble (bottom-right)
- Expandable chat window
- Message history
- Typing indicator
- Quick action buttons

Generate complete HR chatbot with OpenAI integration and function calling.
```

---

# STAGE 3 COMPLETION CHECKLIST

✅ ML infrastructure set up
✅ Resume parser working (85%+ accuracy)
✅ Candidate scoring and ranking
✅ AI recruitment chatbot
✅ Facial recognition for attendance
✅ Attendance anomaly detection
✅ Performance prediction model
✅ Attrition prediction model
✅ HR AI chatbot (employee self-service)
✅ 40% of routine tasks automated
✅ AI models deployed and monitored
✅ Model retraining pipeline

---

# STAGE 4: FULL AUTOMATION + URDU LANGUAGE (Months 15-19)

## Overview
Achieve 100% AI-driven automation for routine tasks and add complete Urdu language support.

---

## STAGE 4.1: AUTONOMOUS RECRUITMENT

### Task 4.1.1: End-to-End Automated Recruitment

**Prompt to AI Agent:**
```
Build fully autonomous recruitment system that requires minimal human intervention.

**Automated Workflow:**

1. **Job Posting Automation:**
   - AI generates job description from template
   - Auto-post to multiple job boards (LinkedIn, Indeed, Rozee.pk)
   - Auto-share on social media
   - Track posting performance

2. **Candidate Sourcing:**
   - AI searches LinkedIn for potential candidates
   - Sends automated InMail/messages
   - Tracks responses
   - Adds to candidate pool

3. **Application Screening:**
   - Auto-parse resumes
   - Auto-score against requirements
   - Auto-reject unqualified (with polite email)
   - Auto-shortlist qualified candidates

4. **AI Video Interviews:**
   - Send video interview link
   - AI asks predefined questions
   - Candidate records video responses
   - AI analyzes responses (content + sentiment + body language)
   - Scores candidate

5. **Interview Scheduling:**
   - AI checks interviewer calendars
   - Sends available slots to candidate
   - Auto-schedules based on candidate selection
   - Sends calendar invites
   - Sends reminders

6. **Final Decision:**
   - AI compiles all data (resume score, video interview, tests)
   - Generates recommendation
   - Human approves/rejects
   - AI sends offer letter or rejection

**Implementation:**

```typescript
class AutonomousRecruitment {
  async processApplication(applicationId: string) {
    const application = await this.getApplication(applicationId);
    
    // Step 1: Parse resume
    const parsed = await mlService.parseResume(application.resumeUrl);
    await this.updateApplication(applicationId, { parsedData: parsed });
    
    // Step 2: Score resume
    const job = await this.getJob(application.jobId);
    const score = await mlService.scoreResume(parsed, job.requirements);
    await this.updateApplication(applicationId, { score });
    
    // Step 3: Auto decision based on score
    if (score < 30) {
      // Auto-reject
      await this.rejectApplication(applicationId, "AUTOMATED", 
        "Unfortunately, your qualifications don't match our requirements.");
      return;
    }
    
    if (score > 70) {
      // Auto-shortlist for interview
      await this.shortlistApplication(applicationId);
      await this.sendVideoInterviewLink(applicationId);
      return;
    }
    
    // Score 30-70: Send to HR for manual review
    await this.flagForHRReview(applicationId);
  }
  
  async sendVideoInterviewLink(applicationId: string) {
    const application = await this.getApplication(applicationId);
    const link = await this.generateVideoInterviewLink(applicationId);
    
    await emailService.send({
      to: application.email,
      subject: "Video Interview - Next Step",
      template: "video-interview-invitation",
      data: { link, expiryDays: 7 }
    });
    
    await this.updateApplication(applicationId, { 
      status: "VIDEO_INTERVIEW_SENT",
      videoInterviewLink: link
    });
  }
  
  async processVideoInterview(applicationId: string, videoUrl: string) {
    // AI analyzes video
    const analysis = await mlService.analyzeVideoInterview(videoUrl);
    
    await this.updateApplication(applicationId, {
      videoInterviewAnalysis: analysis,
      videoInterviewScore: analysis.score
    });
    
    // Auto-decision
    if (analysis.score > 75) {
      // Schedule human interview
      await this.scheduleInterview(applicationId);
    } else if (analysis.score < 50) {
      await this.rejectApplication(applicationId, "AUTOMATED",
        "Thank you for your interest. We've decided to move forward with other candidates.");
    } else {
      await this.flagForHRReview(applicationId);
    }
  }
  
  async scheduleInterview(applicationId: string) {
    const application = await this.getApplication(applicationId);
    const job = await this.getJob(application.jobId);
    
    // Get interviewers
    const interviewers = await this.getInterviewers(job.departmentId);
    
    // Find available slots
    const availableSlots = await calendarService.findAvailableSlots(
      interviewers,
      { daysAhead: 7, duration: 60 }
    );
    
    // Send options to candidate
    await emailService.send({
      to: application.email,
      subject: "Schedule Your Interview",
      template: "interview-scheduling",
      data: { slots: availableSlots }
    });
    
    await this.updateApplication(applicationId, {
      status: "INTERVIEW_SCHEDULING",
      availableSlots
    });
  }
  
  async generateOfferLetter(applicationId: string) {
    const application = await this.getApplication(applicationId);
    const job = await this.getJob(application.jobId);
    
    // AI generates offer letter
    const offerLetter = await this.generateFromTemplate("offer-letter", {
      candidateName: application.name,
      position: job.title,
      department: job.department,
      salary: application.offeredSalary,
      joiningDate: application.tentativeJoiningDate,
      benefits: job.benefits
    });
    
    // Send for e-signature
    const signatureRequest = await docusignService.sendForSignature({
      document: offerLetter,
      signers: [
        { email: application.email, name: application.name },
        { email: "hr@company.com", name: "HR Manager" }
      ]
    });
    
    await this.updateApplication(applicationId, {
      status: "OFFER_SENT",
      offerLetterId: signatureRequest.id
    });
  }
}
```

Generate complete autonomous recruitment system.
```

---

## STAGE 4.2: URDU LANGUAGE INFRASTRUCTURE

### Task 4.2.1: Urdu NLP Setup

**Prompt to AI Agent:**
```
Set up Urdu Natural Language Processing infrastructure.

**Requirements:**

1. **Urdu Language Models:**
   - Use mBERT (Multilingual BERT)
   - Fine-tune on Urdu HR corpus
   - Create Urdu tokenizer
   - Create Urdu sentiment analyzer

2. **Urdu Text Processing:**
   - Urdu normalization (handle different Unicode representations)
   - Urdu stemming
   - Stop word removal
   - Named Entity Recognition for Urdu

3. **Translation Service:**
   - English ↔ Urdu translation
   - Use Google Translate API
   - Cache translations
   - Handle mixed language (Roman Urdu + English)

**Implementation:**

```python
from transformers import AutoTokenizer, AutoModel
import torch

class UrduNLP:
    def __init__(self):
        # Load multilingual model
        self.tokenizer = AutoTokenizer.from_pretrained("bert-base-multilingual-cased")
        self.model = AutoModel.from_pretrained("bert-base-multilingual-cased")
    
    def analyze_sentiment(self, text):
        """Analyze sentiment of Urdu text"""
        # Tokenize
        inputs = self.tokenizer(text, return_tensors="pt", padding=True, truncation=True)
        
        # Get embeddings
        with torch.no_grad():
            outputs = self.model(**inputs)
        
        # Simple sentiment classifier (train your own for better results)
        # This is a placeholder
        embeddings = outputs.last_hidden_state.mean(dim=1)
        
        # Your trained sentiment classifier here
        sentiment_score = self.sentiment_classifier(embeddings)
        
        return {
            "sentiment": "positive" if sentiment_score > 0.5 else "negative",
            "score": sentiment_score
        }
    
    def extract_entities(self, text):
        """Extract entities from Urdu text"""
        # Use NER model
        entities = self.ner_model(text)
        return entities
    
    def normalize_urdu(self, text):
        """Normalize Urdu text (handle different Unicode forms)"""
        import unicodedata
        return unicodedata.normalize('NFKC', text)
    
    def detect_language(self, text):
        """Detect if text is Urdu, English, or mixed"""
        urdu_chars = sum(1 for c in text if '\u0600' <= c <= '\u06FF')
        english_chars = sum(1 for c in text if c.isalpha() and c.isascii())
        total_chars = urdu_chars + english_chars
        
        if total_chars == 0:
            return "unknown"
        
        urdu_ratio = urdu_chars / total_chars
        
        if urdu_ratio > 0.7:
            return "urdu"
        elif urdu_ratio < 0.3:
            return "english"
        else:
            return "mixed"

class TranslationService:
    def __init__(self):
        self.cache = {}  # Cache translations
    
    async def translate(self, text, source_lang, target_lang):
        """Translate text"""
        cache_key = f"{source_lang}_{target_lang}_{text}"
        
        if cache_key in self.cache:
            return self.cache[cache_key]
        
        # Use Google Translate API
        from googletrans import Translator
        translator = Translator()
        
        result = translator.translate(text, src=source_lang, dest=target_lang)
        translated = result.text
        
        # Cache it
        self.cache[cache_key] = translated
        
        return translated
    
    async def translate_batch(self, texts, source_lang, target_lang):
        """Translate multiple texts efficiently"""
        translations = []
        for text in texts:
            translated = await self.translate(text, source_lang, target_lang)
            translations.append(translated)
        return translations
```

**API Endpoints:**
```
POST   /api/language/detect        # Detect language
POST   /api/language/translate     # Translate text
POST   /api/language/sentiment     # Sentiment analysis
POST   /api/language/entities      # Extract entities
```

Generate complete Urdu NLP infrastructure.
```

### Task 4.2.2: Urdu UI Implementation

**Prompt to AI Agent:**
```
Implement complete Urdu interface for web and mobile.

**Requirements:**

1. **RTL (Right-to-Left) Support:**
   - All layouts must support RTL
   - Text alignment: right
   - Icons and buttons mirrored
   - Forms RTL-compatible

2. **Urdu Fonts:**
   - Use Noto Nastaliq Urdu (beautiful Nastaliq style)
   - Fallback: Jameel Noori Nastaliq
   - Import from Google Fonts

3. **Language Switcher:**
   - Toggle between English and Urdu
   - Remember user preference
   - Instant UI update (no page reload)

4. **Bilingual Data:**
   - Store both English and Urdu in database
   - Display based on user language preference

**Frontend Implementation:**

```typescript
// i18n Setup (React)
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Translation files
import enTranslations from './locales/en.json';
import urTranslations from './locales/ur.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      ur: { translation: urTranslations }
    },
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

// Component with RTL support
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';

function App() {
  const { t, i18n } = useTranslation();
  
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    
    // Update document direction
    document.dir = lng === 'ur' ? 'rtl' : 'ltr';
    
    // Update HTML lang attribute
    document.documentElement.lang = lng;
    
    // Save preference
    localStorage.setItem('language', lng);
  };
  
  useEffect(() => {
    // Load saved preference
    const savedLang = localStorage.getItem('language');
    if (savedLang) {
      changeLanguage(savedLang);
    }
  }, []);
  
  return (
    <div className={i18n.language === 'ur' ? 'font-urdu' : 'font-english'}>
      <nav>
        <button onClick={() => changeLanguage('en')}>English</button>
        <button onClick={() => changeLanguage('ur')}>اردو</button>
      </nav>
      
      <h1>{t('dashboard.title')}</h1>
      <p>{t('dashboard.welcome', { name: user.name })}</p>
    </div>
  );
}

// Tailwind CSS config for RTL
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        urdu: ['Noto Nastaliq Urdu', 'serif'],
        english: ['Inter', 'sans-serif']
      }
    }
  },
  plugins: [
    require('tailwindcss-rtl')
  ]
}

// Import Urdu font in index.html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap" rel="stylesheet">
```

**Translation Files:**

```json
// en.json
{
  "dashboard": {
    "title": "Dashboard",
    "welcome": "Welcome, {{name}}!",
    "employees": "Employees",
    "attendance": "Attendance",
    "leaves": "Leaves",
    "payroll": "Payroll"
  },
  "employee": {
    "add": "Add Employee",
    "edit": "Edit Employee",
    "delete": "Delete Employee",
    "name": "Name",
    "email": "Email",
    "department": "Department"
  }
}

// ur.json
{
  "dashboard": {
    "title": "ڈیش بورڈ",
    "welcome": "خوش آمدید، {{name}}!",
    "employees": "ملازمین",
    "attendance": "حاضری",
    "leaves": "چھٹیاں",
    "payroll": "تنخواہ"
  },
  "employee": {
    "add": "ملازم شامل کریں",
    "edit": "ملازم میں ترمیم کریں",
    "delete": "ملازم حذف کریں",
    "name": "نام",
    "email": "ای میل",
    "department": "شعبہ"
  }
}
```

**Database Schema Update:**

```prisma
model Department {
  id        String @id @default(uuid())
  nameEn    String // English name
  nameUr    String // Urdu name
  // ...
}

model LeaveType {
  id        String @id @default(uuid())
  nameEn    String
  nameUr    String
  // ...
}
```

Generate complete bilingual UI with RTL support.
```

### Task 4.2.3: Urdu Document Templates

**Prompt to AI Agent:**
```
Create Urdu document templates for all HR documents.

**Documents to Create:**

1. Offer Letter (Urdu)
2. Experience Certificate (Urdu)
3. Salary Slip (Urdu)
4. Leave Application Form (Urdu)
5. Employee Handbook (Urdu)
6. Policies (Urdu)

**Implementation:**

```typescript
// Document templates with Urdu support

const offerLetterTemplateUrdu = `
<!DOCTYPE html>
<html dir="rtl" lang="ur">
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap');
    
    body {
      font-family: 'Noto Nastaliq Urdu', serif;
      direction: rtl;
      text-align: right;
      padding: 40px;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .company-logo {
      max-width: 200px;
    }
    .content {
      line-height: 2;
      font-size: 16px;
    }
    .signature {
      margin-top: 60px;
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="{{companyLogo}}" class="company-logo" />
    <h1>{{companyNameUr}}</h1>
    <p>{{companyAddressUr}}</p>
  </div>
  
  <div class="content">
    <p>تاریخ: {{dateUr}}</p>
    
    <p>جناب {{candidateNameUr}}</p>
    
    <p>السلام علیکم،</p>
    
    <p>ہمیں آپ کو یہ بتاتے ہوئے خوشی ہو رہی ہے کہ آپ کو {{positionUr}} کی پوزیشن پر ہماری کمپنی میں منتخب کیا گیا ہے۔</p>
    
    <p>تنخواہ: {{salaryUr}} روپے ماہانہ</p>
    <p>محکمہ: {{departmentUr}}</p>
    <p>شمولیت کی تاریخ: {{joiningDateUr}}</p>
    
    <p>براہ کرم {{joiningDateUr}} کو صبح 9 بجے اپنے دستاویزات کے ساتھ آفس میں حاضر ہوں۔</p>
    
    <p>مبارک ہو!</p>
  </div>
  
  <div class="signature">
    <p>شکریہ،</p>
    <p>{{hrManagerNameUr}}</p>
    <p>ایچ آر مینیجر</p>
  </div>
</body>
</html>
`;

// Payslip template (Urdu)
const payslipTemplateUrdu = `
<!DOCTYPE html>
<html dir="rtl" lang="ur">
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap');
    
    body {
      font-family: 'Noto Nastaliq Urdu', serif;
      direction: rtl;
      padding: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: right;
    }
    th {
      background-color: #f2f2f2;
    }
    .total {
      font-weight: bold;
      background-color: #e8f4f8;
    }
  </style>
</head>
<body>
  <h1 style="text-align: center;">تنخواہ کی پرچی</h1>
  
  <div>
    <p><strong>ملازم کا نام:</strong> {{employeeNameUr}}</p>
    <p><strong>ملازم کوڈ:</strong> {{employeeCode}}</p>
    <p><strong>محکمہ:</strong> {{departmentUr}}</p>
    <p><strong>عہدہ:</strong> {{designationUr}}</p>
    <p><strong>مہینہ:</strong> {{monthUr}} {{year}}</p>
  </div>
  
  <h3>آمدنی</h3>
  <table>
    <tr>
      <th>تفصیل</th>
      <th>رقم (روپے)</th>
    </tr>
    <tr>
      <td>بنیادی تنخواہ</td>
      <td>{{basicSalary}}</td>
    </tr>
    <tr>
      <td>مکان کرایہ الاؤنس</td>
      <td>{{houseRent}}</td>
    </tr>
    <tr>
      <td>طبی الاؤنس</td>
      <td>{{medical}}</td>
    </tr>
    <tr>
      <td>نقل و حمل الاؤنس</td>
      <td>{{conveyance}}</td>
    </tr>
    <tr class="total">
      <td>کل آمدنی</td>
      <td>{{grossSalary}}</td>
    </tr>
  </table>
  
  <h3>کٹوتیاں</h3>
  <table>
    <tr>
      <th>تفصیل</th>
      <th>رقم (روپے)</th>
    </tr>
    <tr>
      <td>پراویڈنٹ فنڈ</td>
      <td>{{providentFund}}</td>
    </tr>
    <tr>
      <td>انکم ٹیکس</td>
      <td>{{incomeTax}}</td>
    </tr>
    <tr>
      <td>غیر حاضری کٹوتی</td>
      <td>{{absentDeduction}}</td>
    </tr>
    <tr class="total">
      <td>کل کٹوتیاں</td>
      <td>{{totalDeductions}}</td>
    </tr>
  </table>
  
  <h3 style="background-color: #d4edda; padding: 15px; margin-top: 20px;">
    خالص تنخواہ: {{netSalary}} روپے
  </h3>
  
  <p style="margin-top: 40px; font-size: 12px;">
    یہ کمپیوٹر سے تیار کردہ دستاویز ہے، اس پر دستخط کی ضرورت نہیں۔
  </p>
</body>
</html>
`;

class UrduDocumentGenerator {
  async generateOfferLetter(data, language = 'en') {
    const template = language === 'ur' ? offerLetterTemplateUrdu : offerLetterTemplateEn;
    
    // Convert dates to Urdu if needed
    if (language === 'ur') {
      data.dateUr = this.formatDateUrdu(data.date);
      data.joiningDateUr = this.formatDateUrdu(data.joiningDate);
    }
    
    // Replace placeholders
    let html = template;
    for (const [key, value] of Object.entries(data)) {
      html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    
    // Generate PDF
    const pdf = await this.htmlToPdf(html);
    return pdf;
  }
  
  formatDateUrdu(date) {
    const months = [
      'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
      'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'
    ];
    
    const d = new Date(date);
    const day = this.convertToUrduNumerals(d.getDate());
    const month = months[d.getMonth()];
    const year = this.convertToUrduNumerals(d.getFullYear());
    
    return `${day} ${month} ${year}`;
  }
  
  convertToUrduNumerals(number) {
    const urduNumerals = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return number.toString().split('').map(d => urduNumerals[parseInt(d)]).join('');
  }
  
  async htmlToPdf(html) {
    // Use puppeteer to generate PDF
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(html);
    const pdf = await page.pdf({ format: 'A4' });
    await browser.close();
    return pdf;
  }
}
```

Generate all Urdu document templates.
```

---

## STAGE 4.3: FULL AUTOMATION WORKFLOWS

### Task 4.3.1: Auto-Payroll Processing

**Prompt to AI Agent:**
```
Build 100% automated payroll processing system.

**Features:**

1. **Automatic Trigger:**
   - Runs on 25th of every month (configurable)
   - Cron job triggers payroll processing

2. **Automated Steps:**
   - Fetch all active employees
   - Calculate attendance (present, absent, leaves)
   - Apply attendance deductions
   - Add overtime pay
   - Deduct loan installments
   - Calculate taxes
   - Generate payslips
   - Send payslips via email
   - Export bank transfer file
   - Mark as processed

3. **Error Handling:**
   - If any employee calculation fails, log and skip
   - Send summary report to HR
   - Highlight issues that need manual intervention

4. **Notifications:**
   - Notify HR when processing starts
   - Notify HR when processing completes
   - Notify employees (payslip generated)
   - Notify finance (ready for disbursement)

**Implementation:**

```typescript
// Cron job (runs monthly)
import cron from 'node-cron';

class AutomatedPayroll {
  constructor() {
    // Run on 25th of every month at 2 AM
    cron.schedule('0 2 25 * *', () => {
      this.processMonthlyPayroll();
    });
  }
  
  async processMonthlyPayroll() {
    const month = new Date().toISOString().substring(0, 7); // YYYY-MM
    
    console.log(`Starting automated payroll for ${month}`);
    
    // Notify HR
    await notificationService.send({
      to: 'hr@company.com',
      subject: `Payroll Processing Started - ${month}`,
      body: `Automated payroll processing has started for ${month}.`
    });
    
    try {
      // Get all active employees
      const employees = await employeeService.findAll({ status: 'ACTIVE' });
      
      const results = {
        success: [],
        failed: [],
        total: employees.length
      };
      
      // Process each employee
      for (const employee of employees) {
        try {
          await this.processEmployeePayroll(employee, month);
          results.success.push(employee.id);
        } catch (error) {
          console.error(`Failed to process payroll for ${employee.employeeCode}:`, error);
          results.failed.push({
            employeeId: employee.id,
            employeeCode: employee.employeeCode,
            error: error.message
          });
        }
      }
      
      // Generate summary
      const summary = {
        month,
        processedAt: new Date(),
        totalEmployees: results.total,
        successCount: results.success.length,
        failedCount: results.failed.length,
        failedEmployees: results.failed
      };
      
      // Save summary
      await payrollService.saveSummary(summary);
      
      // Notify HR
      await this.sendSummaryEmail(summary);
      
      // If all successful, mark for disbursement
      if (results.failed.length === 0) {
        await this.markForDisbursement(month);
      }
      
    } catch (error) {
      console.error('Payroll processing failed:', error);
      await notificationService.send({
        to: 'hr@company.com',
        subject: `URGENT: Payroll Processing Failed - ${month}`,
        body: `Payroll processing encountered a critical error: ${error.message}`
      });
    }
  }
  
  async processEmployeePayroll(employee, month) {
    // 1. Get salary structure
    const salaryStructure = await salaryService.getStructure(employee.id);
    
    // 2. Get attendance data
    const attendance = await attendanceService.getMonthSummary(employee.id, month);
    
    // 3. Get leave data
    const leaves = await leaveService.getApprovedLeaves(employee.id, month);
    
    // 4. Get loan installments
    const loans = await loanService.getPendingInstallments(employee.id, month);
    
    // 5. Calculate earnings
    const grossSalary = salaryStructure.components
      .filter(c => c.type === 'EARNING')
      .reduce((sum, c) => sum + c.amount, 0);
    
    // 6. Calculate attendance deductions
    const workingDays = attendance.workingDays;
    const absentDays = attendance.absentDays;
    const perDaySalary = grossSalary / workingDays;
    const absentDeduction = perDaySalary * absentDays;
    
    // 7. Calculate overtime
    const overtimePay = this.calculateOvertimePay(attendance.overtimeHours, salaryStructure.basic);
    
    // 8. Calculate deductions
    let totalDeductions = 0;
    
    // Provident fund
    const pf = grossSalary * 0.12; // 12%
    totalDeductions += pf;
    
    // Tax
    const tax = this.calculateTax(grossSalary * 12); // Annual
    totalDeductions += tax / 12; // Monthly
    
    // Absent deduction
    totalDeductions += absentDeduction;
    
    // Loan installments
    const loanDeduction = loans.reduce((sum, loan) => sum + loan.installmentAmount, 0);
    totalDeductions += loanDeduction;
    
    // 9. Calculate net salary
    const netSalary = grossSalary + overtimePay - totalDeductions;
    
    // 10. Generate payslip
    const payslip = await payrollService.createPayslip({
      employeeId: employee.id,
      month,
      workingDays,
      presentDays: attendance.presentDays,
      absentDays,
      leaveDays: leaves.length,
      grossSalary,
      overtimePay,
      deductions: {
        providentFund: pf,
        tax: tax / 12,
        absent: absentDeduction,
        loan: loanDeduction,
        total: totalDeductions
      },
      netSalary,
      status: 'GENERATED'
    });
    
    // 11. Generate PDF
    const pdf = await documentService.generatePayslipPDF(payslip);
    
    // 12. Send email
    await emailService.sendPayslip(employee.email, pdf);
    
    // 13. Mark loan installments as paid
    for (const loan of loans) {
      await loanService.markInstallmentPaid(loan.id);
    }
    
    return payslip;
  }
  
  calculateOvertimePay(hours, basicSalary) {
    // Overtime rate: 1.5x hourly rate
    const hourlyRate = basicSalary / (22 * 8); // 22 working days, 8 hours
    return hours * hourlyRate * 1.5;
  }
  
  calculateTax(annualSalary) {
    // Pakistan tax slabs (simplified)
    const slabs = [
      { limit: 600000, rate: 0 },
      { limit: 1200000, rate: 0.05 },
      { limit: 2400000, rate: 0.15 },
      { limit: 4800000, rate: 0.25 },
      { limit: Infinity, rate: 0.35 }
    ];
    
    let tax = 0;
    let remaining = annualSalary;
    let previousLimit = 0;
    
    for (const slab of slabs) {
      const taxableAmount = Math.min(remaining, slab.limit - previousLimit);
      tax += taxableAmount * slab.rate;
      remaining -= taxableAmount;
      previousLimit = slab.limit;
      
      if (remaining <= 0) break;
    }
    
    return tax;
  }
  
  async markForDisbursement(month) {
    await payrollService.updateStatus(month, 'READY_FOR_DISBURSEMENT');
    
    // Export bank file
    const bankFile = await this.exportBankFile(month);
    
    // Notify finance
    await notificationService.send({
      to: 'finance@company.com',
      subject: `Payroll Ready for Disbursement - ${month}`,
      body: `Payroll for ${month} is ready. Please find attached bank file.`,
      attachments: [bankFile]
    });
  }
  
  async exportBankFile(month) {
    // Get all payslips
    const payslips = await payrollService.getPayslips(month);
    
    // Generate CSV for bank
    const csv = payslips.map(p => 
      `${p.employee.accountNumber},${p.netSalary},${p.employee.name}`
    ).join('\n');
    
    return {
      filename: `salary_${month}.csv`,
      content: csv
    };
  }
}

// Initialize
new AutomatedPayroll();
```

Generate complete automated payroll system.
```

---

# STAGE 4 COMPLETION CHECKLIST

✅ Autonomous recruitment (90% automated)
✅ Complete Urdu interface (web + mobile)
✅ Urdu NLP working
✅ Urdu document templates
✅ Automated payroll (100% automated)
✅ Automated attendance processing
✅ Automated leave management
✅ 80%+ tasks fully automated
✅ Bilingual AI chatbot
✅ 60%+ users using Urdu
✅ Translation service working

---

# STAGE 5: VOICE AGENT (Months 20-24)

## Overview
Add voice interface for hands-free interaction in English and Urdu.

---

## STAGE 5.1: VOICE INFRASTRUCTURE SETUP

### Task 5.1.1: Speech Recognition Setup

**Prompt to AI Agent:**
```
Set up speech-to-text (STT) infrastructure for English and Urdu.

**Requirements:**

1. **Speech Recognition Service:**
   - Use OpenAI Whisper API (excellent multilingual support)
   - Fallback: Google Cloud Speech-to-Text
   - Support both English and Urdu
   - Handle code-mixing (Romanized Urdu + English)

2. **Audio Processing:**
   - Accept audio input (WebRTC, file upload)
   - Audio format: WAV, MP3, OGG
   - Sample rate: 16kHz (optimal for speech)
   - Noise reduction
   - Voice Activity Detection (VAD)

**Implementation:**

```typescript
// Voice Recognition Service
import OpenAI from 'openai';
import fs from 'fs';

class VoiceRecognitionService {
  private openai: OpenAI;
  
  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  
  async transcribeAudio(audioFile: string, language: 'en' | 'ur' = 'en') {
    try {
      // Transcribe using Whisper
      const transcription = await this.openai.audio.transcriptions.create({
        file: fs.createReadStream(audioFile),
        model: 'whisper-1',
        language: language === 'ur' ? 'ur' : 'en',
        response_format: 'json',
        temperature: 0.2 // Lower temperature for more accurate transcription
      });
      
      return {
        text: transcription.text,
        language,
        confidence: 0.95 // Whisper doesn't provide confidence, using default
      };
    } catch (error) {
      console.error('Transcription error:', error);
      throw error;
    }
  }
  
  async transcribeStream(audioStream: ReadableStream) {
    // For real-time transcription
    // This is more complex and might need a different service
    // You could use Google Cloud Speech-to-Text streaming
    
    const speech = require('@google-cloud/speech');
    const client = new speech.SpeechClient();
    
    const request = {
      config: {
        encoding: 'LINEAR16',
        sampleRateHertz: 16000,
        languageCode: 'en-US',
        alternativeLanguageCodes: ['ur-PK'],
        enableAutomaticPunctuation: true
      },
      interimResults: true
    };
    
    const recognizeStream = client
      .streamingRecognize(request)
      .on('data', data => {
        const transcription = data.results[0]?.alternatives[0]?.transcript;
        if (transcription) {
          this.emit('transcription', transcription);
        }
      })
      .on('error', error => {
        console.error('Streaming error:', error);
      });
    
    audioStream.pipe(recognizeStream);
  }
  
  detectLanguage(text: string) {
    // Simple language detection
    const urduPattern = /[\u0600-\u06FF]/;
    return urduPattern.test(text) ? 'ur' : 'en';
  }
}

// API Endpoints
app.post('/api/voice/transcribe', upload.single('audio'), async (req, res) => {
  try {
    const audioFile = req.file.path;
    const language = req.body.language || 'en';
    
    const result = await voiceService.transcribeAudio(audioFile, language);
    
    // Clean up temp file
    fs.unlinkSync(audioFile);
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

Generate complete speech recognition service.
```

### Task 5.1.2: Text-to-Speech Setup

**Prompt to AI Agent:**
```
Set up text-to-speech (TTS) infrastructure for English and Urdu.

**Requirements:**

1. **TTS Service:**
   - Use ElevenLabs (best quality) or Google Cloud TTS
   - Natural-sounding voices
   - Support English and Urdu
   - Adjustable speed and pitch

2. **Voice Selection:**
   - Multiple voice options (male/female)
   - Natural intonation
   - Emotion support (friendly, professional)

**Implementation:**

```typescript
import { ElevenLabsClient } from 'elevenlabs';
import fs from 'fs';

class TextToSpeechService {
  private client: ElevenLabsClient;
  private voices = {
    en: {
      male: 'voice-id-1',
      female: 'voice-id-2'
    },
    ur: {
      male: 'voice-id-3',
      female: 'voice-id-4'
    }
  };
  
  constructor() {
    this.client = new ElevenLabsClient({
      apiKey: process.env.ELEVENLABS_API_KEY
    });
  }
  
  async generateSpeech(text: string, language: 'en' | 'ur' = 'en', voice: 'male' | 'female' = 'female') {
    try {
      const voiceId = this.voices[language][voice];
      
      const audio = await this.client.generate({
        voice: voiceId,
        text,
        model_id: 'eleven_multilingual_v2'
      });
      
      // Convert to buffer
      const chunks = [];
      for await (const chunk of audio) {
        chunks.push(chunk);
      }
      const audioBuffer = Buffer.concat(chunks);
      
      return audioBuffer;
    } catch (error) {
      console.error('TTS error:', error);
      throw error;
    }
  }
  
  async generateSpeechFile(text: string, outputPath: string, language: 'en' | 'ur' = 'en') {
    const audio = await this.generateSpeech(text, language);
    fs.writeFileSync(outputPath, audio);
    return outputPath;
  }
  
  // Alternative: Google Cloud TTS (if ElevenLabs not available)
  async generateSpeechGoogle(text: string, language: 'en' | 'ur' = 'en') {
    const textToSpeech = require('@google-cloud/text-to-speech');
    const client = new textToSpeech.TextToSpeechClient();
    
    const languageCode = language === 'ur' ? 'ur-PK' : 'en-US';
    
    const request = {
      input: { text },
      voice: {
        languageCode,
        ssmlGender: 'NEUTRAL'
      },
      audioConfig: {
        audioEncoding: 'MP3',
        speakingRate: 1.0,
        pitch: 0.0
      }
    };
    
    const [response] = await client.synthesizeSpeech(request);
    return response.audioContent;
  }
}

// API Endpoint
app.post('/api/voice/speak', async (req, res) => {
  try {
    const { text, language = 'en', voice = 'female' } = req.body;
    
    const audio = await ttsService.generateSpeech(text, language, voice);
    
    res.setHeader('Content-Type', 'audio/mpeg');
    res.send(audio);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

Generate complete TTS service.
```

---

## STAGE 5.2: VOICE AGENT IMPLEMENTATION

### Task 5.2.1: Voice Agent Core

**Prompt to AI Agent:**
```
Build the core voice agent that understands commands and executes actions.

**Features:**

1. **Voice Commands:**
   English:
   - "Check my leave balance"
   - "Apply for leave from tomorrow for 2 days"
   - "What time did I clock in today?"
   - "Show my payslip for last month"
   - "Who is absent today?"
   
   Urdu:
   - "میرا چھٹی کا بیلنس بتائیں"
   - "کل سے دو دن کی چھٹی لگا دیں"
   - "آج میں کتنے بجے آیا تھا"
   - "پچھلے مہینے کی تنخواہ کی سلپ دکھائیں"
   - "آج کون غیر حاضر ہے"

2. **Conversation Flow:**
   - Greeting
   - Listen to command
   - Understand intent
   - Extract entities
   - Ask clarifying questions if needed
   - Execute action
   - Speak response
   - Wait for next command

3. **Context Management:**
   - Remember conversation history
   - Handle follow-up questions
   - Multi-turn conversations

**Implementation:**

```typescript
import OpenAI from 'openai';

class VoiceAgent {
  private openai: OpenAI;
  private conversations: Map<string, any[]> = new Map();
  
  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  
  async processVoiceCommand(userId: string, audioFile: string) {
    // 1. Transcribe audio
    const transcription = await voiceService.transcribeAudio(audioFile);
    const userMessage = transcription.text;
    const language = voiceService.detectLanguage(userMessage);
    
    console.log(`User (${language}): ${userMessage}`);
    
    // 2. Get user context
    const user = await userService.findById(userId);
    
    // 3. Get conversation history
    const history = this.conversations.get(userId) || [];
    
    // 4. Call OpenAI with function calling
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: this.getSystemPrompt(user, language)
        },
        ...history,
        {
          role: 'user',
          content: userMessage
        }
      ],
      functions: this.getFunctions(language),
      function_call: 'auto',
      temperature: 0.7
    });
    
    const choice = response.choices[0];
    let responseText = '';
    
    // 5. Handle function call
    if (choice.finish_reason === 'function_call') {
      const functionName = choice.message.function_call.name;
      const args = JSON.parse(choice.message.function_call.arguments);
      
      console.log(`Executing function: ${functionName}`, args);
      
      // Execute function
      const result = await this.executeFunction(functionName, args, userId);
      
      // Get response about result
      const followUp = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          ...history,
          { role: 'user', content: userMessage },
          choice.message,
          {
            role: 'function',
            name: functionName,
            content: JSON.stringify(result)
          }
        ]
      });
      
      responseText = followUp.choices[0].message.content;
    } else {
      responseText = choice.message.content;
    }
    
    console.log(`Assistant (${language}): ${responseText}`);
    
    // 6. Convert response to speech
    const audioResponse = await ttsService.generateSpeech(responseText, language);
    
    // 7. Update conversation history
    history.push(
      { role: 'user', content: userMessage },
      { role: 'assistant', content: responseText }
    );
    this.conversations.set(userId, history);
    
    return {
      text: responseText,
      audio: audioResponse,
      language
    };
  }
  
  getSystemPrompt(user: any, language: string) {
    if (language === 'ur') {
      return `آپ ${user.companyName} کے لیے ایک AI HR اسسٹنٹ ہیں۔
      آپ ${user.firstName} ${user.lastName} کی مدد کر رہے ہیں۔
      
      آپ یہ کام کر سکتے ہیں:
      - چھٹی کا بیلنس چیک کرنا
      - چھٹی کے لیے درخواست دینا
      - حاضری دیکھنا
      - تنخواہ کی سلپ دیکھنا
      - اور بہت کچھ
      
      مہربانی سے، مددگار، اور واضح جوابات دیں۔`;
    }
    
    return `You are an AI HR assistant for ${user.companyName}.
    You are helping ${user.firstName} ${user.lastName} (Employee ID: ${user.employeeCode}).
    
    You can help with:
    - Checking leave balance
    - Applying for leaves
    - Viewing attendance
    - Getting payslips
    - And more
    
    Be professional, helpful, and conversational. Keep responses concise for voice interaction.`;
  }
  
  getFunctions(language: string) {
    if (language === 'ur') {
      return [
        {
          name: 'get_leave_balance',
          description: 'چھٹی کا بیلنس چیک کریں',
          parameters: { type: 'object', properties: {} }
        },
        {
          name: 'apply_leave',
          description: 'چھٹی کے لیے درخواست دیں',
          parameters: {
            type: 'object',
            properties: {
              leaveType: { type: 'string', description: 'چھٹی کی قسم' },
              startDate: { type: 'string', description: 'شروع کی تاریخ' },
              endDate: { type: 'string', description: 'آخری تاریخ' },
              reason: { type: 'string', description: 'وجہ' }
            },
            required: ['leaveType', 'startDate', 'endDate', 'reason']
          }
        },
        // More functions...
      ];
    }
    
    return [
      {
        name: 'get_leave_balance',
        description: 'Get leave balance',
        parameters: { type: 'object', properties: {} }
      },
      {
        name: 'apply_leave',
        description: 'Apply for leave',
        parameters: {
          type: 'object',
          properties: {
            leaveType: { type: 'string', description: 'Type of leave (annual, sick, casual)' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
            reason: { type: 'string', description: 'Reason for leave' }
          },
          required: ['leaveType', 'startDate', 'endDate', 'reason']
        }
      },
      {
        name: 'get_attendance_today',
        description: 'Get today\'s attendance info',
        parameters: { type: 'object', properties: {} }
      },
      {
        name: 'get_payslip',
        description: 'Get payslip for a specific month',
        parameters: {
          type: 'object',
          properties: {
            month: { type: 'string', description: 'Month (YYYY-MM)' }
          },
          required: ['month']
        }
      },
      {
        name: 'get_team_attendance',
        description: 'Get team attendance (for managers)',
        parameters: { type: 'object', properties: {} }
      }
    ];
  }
  
  async executeFunction(functionName: string, args: any, userId: string) {
    switch (functionName) {
      case 'get_leave_balance':
        return await leaveService.getBalance(userId);
      
      case 'apply_leave':
        return await leaveService.applyLeave(userId, args);
      
      case 'get_attendance_today':
        return await attendanceService.getToday(userId);
      
      case 'get_payslip':
        return await payrollService.getPayslip(userId, args.month);
      
      case 'get_team_attendance':
        return await attendanceService.getTeamAttendance(userId);
      
      default:
        throw new Error(`Unknown function: ${functionName}`);
    }
  }
}

// WebSocket for real-time voice interaction
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws, req) => {
  const userId = req.url.split('userId=')[1];
  
  console.log(`Voice agent connected: ${userId}`);
  
  ws.on('message', async (message) => {
    try {
      // Message contains audio data
      const audioFile = await saveAudioFile(message);
      
      // Process voice command
      const response = await voiceAgent.processVoiceCommand(userId, audioFile);
      
      // Send back audio response
      ws.send(JSON.stringify({
        text: response.text,
        audio: response.audio.toString('base64'),
        language: response.language
      }));
      
    } catch (error) {
      ws.send(JSON.stringify({ error: error.message }));
    }
  });
  
  ws.on('close', () => {
    console.log(`Voice agent disconnected: ${userId}`);
  });
});
```

Generate complete voice agent with English and Urdu support.
```

---

## STAGE 5.3: VOICE UI INTEGRATION

### Task 5.3.1: Web Voice Interface

**Prompt to AI Agent:**
```
Build web interface for voice interaction.

**Features:**

1. **Voice Button:**
   - Microphone button (floating or in header)
   - Press and hold to speak
   - Or click to start/stop
   - Visual feedback (pulsing animation)

2. **Real-time Visualization:**
   - Show audio waveform while speaking
   - Transcription appears in real-time
   - Response text + audio playback

3. **Controls:**
   - Mute/unmute
   - Stop conversation
   - Clear history
   - Language toggle (English/Urdu)

**Implementation:**

```typescript
// React Component
import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

function VoiceInterface() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [response, setResponse] = useState('');
  const [language, setLanguage] = useState<'en' | 'ur'>('en');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  
  useEffect(() => {
    // Connect to WebSocket
    const ws = new WebSocket(`ws://localhost:8080?userId=${userId}`);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.error) {
        console.error(data.error);
        return;
      }
      
      setResponse(data.text);
      
      // Play audio response
      const audio = new Audio(`data:audio/mp3;base64,${data.audio}`);
      audio.play();
      
      setIsProcessing(false);
    };
    
    wsRef.current = ws;
    
    return () => {
      ws.close();
    };
  }, []);
  
  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        
        // Send to voice agent
        setIsProcessing(true);
        wsRef.current?.send(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsListening(true);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Please allow microphone access');
    }
  };
  
  const stopListening = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsListening(false);
    }
  };
  
  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Voice Button */}
      <button
        onMouseDown={startListening}
        onMouseUp={stopListening}
        onTouchStart={startListening}
        onTouchEnd={stopListening}
        className={`
          w-16 h-16 rounded-full flex items-center justify-center
          ${isListening ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}
          hover:scale-110 transition-all shadow-lg
        `}
        disabled={isProcessing}
      >
        {isListening ? (
          <Mic className="w-8 h-8 text-white" />
        ) : (
          <MicOff className="w-8 h-8 text-white" />
        )}
      </button>
      
      {/* Conversation Panel */}
      {(transcription || response) && (
        <div className="absolute bottom-20 right-0 w-80 bg-white rounded-lg shadow-xl p-4 mb-2">
          {transcription && (
            <div className="mb-3">
              <div className="text-sm text-gray-500 mb-1">You said:</div>
              <div className="text-base">{transcription}</div>
            </div>
          )}
          
          {response && (
            <div>
              <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Assistant:
              </div>
              <div className="text-base">{response}</div>
            </div>
          )}
          
          {isProcessing && (
            <div className="flex items-center gap-2 text-gray-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
              Processing...
            </div>
          )}
        </div>
      )}
      
      {/* Language Toggle */}
      <div className="absolute bottom-20 left-0 bg-white rounded-lg shadow-lg p-2">
        <button
          onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
          className="px-3 py-1 text-sm font-medium rounded hover:bg-gray-100"
        >
          {language === 'en' ? 'English' : 'اردو'}
        </button>
      </div>
    </div>
  );
}

export default VoiceInterface;
```

Generate complete web voice interface.
```

### Task 5.3.2: Mobile Voice Interface

**Prompt to AI Agent:**
```
Build mobile app voice interface with React Native.

**Features:**

1. **Voice Button:**
   - Large microphone button
   - Press and hold to speak
   - Visual feedback

2. **Permissions:**
   - Request microphone permission
   - Handle permission denial

3. **Offline Support:**
   - Queue commands if offline
   - Sync when back online

**Implementation:**

```typescript
// React Native Component
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { Mic, MicOff } from 'lucide-react-native';

function VoiceScreen() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [response, setResponse] = useState('');
  
  useEffect(() => {
    requestPermissions();
  }, []);
  
  const requestPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant microphone permission');
    }
  };
  
  const startRecording = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
      
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };
  
  const stopRecording = async () => {
    if (!recording) return;
    
    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    
    const uri = recording.getURI();
    
    // Send to server
    await sendAudioToServer(uri);
    
    setRecording(null);
  };
  
  const sendAudioToServer = async (uri: string) => {
    try {
      const formData = new FormData();
      formData.append('audio', {
        uri,
        type: 'audio/wav',
        name: 'recording.wav',
      } as any);
      
      const response = await fetch(`${API_URL}/api/voice/transcribe`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      setResponse(data.text);
      
      // Play audio response if available
      if (data.audio) {
        const sound = new Audio.Sound();
        await sound.loadAsync({ uri: `data:audio/mp3;base64,${data.audio}` });
        await sound.playAsync();
      }
      
    } catch (error) {
      console.error('Error sending audio:', error);
      Alert.alert('Error', 'Failed to process voice command');
    }
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Voice Assistant</Text>
      
      {response && (
        <View style={styles.responseBox}>
          <Text style={styles.responseText}>{response}</Text>
        </View>
      )}
      
      <TouchableOpacity
        onPressIn={startRecording}
        onPressOut={stopRecording}
        style={[
          styles.micButton,
          isRecording && styles.micButtonActive
        ]}
      >
        {isRecording ? (
          <Mic size={48} color="white" />
        ) : (
          <MicOff size={48} color="white" />
        )}
      </TouchableOpacity>
      
      <Text style={styles.instruction}>
        {isRecording ? 'Release to send' : 'Press and hold to speak'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  responseBox: {
    backgroundColor: '#f0f0f0',
    padding: 20,
    borderRadius: 10,
    marginBottom: 40,
    width: '100%',
  },
  responseText: {
    fontSize: 16,
  },
  micButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  micButtonActive: {
    backgroundColor: '#ef4444',
  },
  instruction: {
    fontSize: 14,
    color: '#666',
  },
});

export default VoiceScreen;
```

Generate complete mobile voice interface.
```

---

## STAGE 5.4: VOICE BIOMETRIC AUTHENTICATION

### Task 5.4.1: Voice Authentication

**Prompt to AI Agent:**
```
Implement voice biometric authentication for secure voice-based access.

**Features:**

1. **Voice Enrollment:**
   - User records 3-5 voice samples
   - Extract voice embeddings
   - Store in database

2. **Voice Verification:**
   - Compare new voice with stored embedding
   - Calculate similarity score
   - Allow access if score > threshold

3. **Security:**
   - Liveness detection (prevent recorded voice playback)
   - Challenge-response (ask random questions)

**Implementation:**

```python
# Voice Biometric Service
import numpy as np
from resemblyzer import VoiceEncoder, preprocess_wav
from pathlib import Path

class VoiceBiometricService:
    def __init__(self):
        self.encoder = VoiceEncoder()
        self.threshold = 0.75  # Similarity threshold
    
    def enroll_voice(self, user_id, audio_files):
        """
        Enroll user voice by creating voice embedding
        audio_files: list of 3-5 audio file paths
        """
        embeddings = []
        
        for audio_file in audio_files:
            # Preprocess audio
            wav = preprocess_wav(audio_file)
            
            # Extract embedding
            embedding = self.encoder.embed_utterance(wav)
            embeddings.append(embedding)
        
        # Average embeddings
        avg_embedding = np.mean(embeddings, axis=0)
        
        # Store in database
        self.save_embedding(user_id, avg_embedding.tolist())
        
        return True
    
    def verify_voice(self, user_id, audio_file):
        """
        Verify if the voice matches the enrolled voice
        """
        # Get stored embedding
        stored_embedding = self.get_embedding(user_id)
        if not stored_embedding:
            raise Exception("User voice not enrolled")
        
        stored_embedding = np.array(stored_embedding)
        
        # Extract embedding from new audio
        wav = preprocess_wav(audio_file)
        new_embedding = self.encoder.embed_utterance(wav)
        
        # Calculate similarity (cosine similarity)
        similarity = np.dot(stored_embedding, new_embedding) / (
            np.linalg.norm(stored_embedding) * np.linalg.norm(new_embedding)
        )
        
        # Check if passes threshold
        is_match = similarity >= self.threshold
        
        return {
            "isMatch": is_match,
            "similarity": float(similarity),
            "threshold": self.threshold
        }
    
    def save_embedding(self, user_id, embedding):
        # Save to database
        db.execute(
            "UPDATE users SET voice_embedding = ? WHERE id = ?",
            (json.dumps(embedding), user_id)
        )
    
    def get_embedding(self, user_id):
        result = db.query(
            "SELECT voice_embedding FROM users WHERE id = ?",
            (user_id,)
        )
        if result and result[0]:
            return json.loads(result[0])
        return None

# API Endpoints
@app.post('/api/voice/enroll')
def enroll_voice(user_id: str, audio_files: List[str]):
    try:
        biometric_service.enroll_voice(user_id, audio_files)
        return {"success": True, "message": "Voice enrolled successfully"}
    except Exception as e:
        return {"success": False, "error": str(e)}

@app.post('/api/voice/verify')
def verify_voice(user_id: str, audio_file: str):
    try:
        result = biometric_service.verify_voice(user_id, audio_file)
        return result
    except Exception as e:
        return {"success": False, "error": str(e)}
```

Generate complete voice biometric authentication.
```

---

# STAGE 5 COMPLETION CHECKLIST

✅ Speech recognition working (English + Urdu)
✅ Text-to-speech working (English + Urdu)
✅ Voice agent understanding commands
✅ Web voice interface
✅ Mobile voice interface
✅ Voice biometric authentication
✅ Real-time voice interaction
✅ Context management
✅ 90%+ voice accuracy
✅ <2 second response time
✅ 40%+ users trying voice features

---

# PROJECT COMPLETION

**Congratulations! You have successfully built a complete, world-class HRMS system.**

## Final System Capabilities:

✅ **Stage 1:** Core HRMS with 10 modules (100 employees → unlimited)
✅ **Stage 2:** Scalable infrastructure + advanced features
✅ **Stage 3:** AI-powered automation (recruitment, attendance, performance, attrition)
✅ **Stage 4:** Full automation + Complete Urdu support
✅ **Stage 5:** Voice interface (English + Urdu)

## System Stats:
- **Automation Level:** 80%+
- **Languages:** English + Urdu
- **Interfaces:** Web + Mobile + Voice
- **AI Models:** 6+ (resume parsing, face recognition, performance prediction, attrition prediction, chatbot, voice agent)
- **Scalability:** Unlimited employees
- **Uptime:** 99.9%+

## Next Steps:
1. User training
2. Go-live
3. Monitor and optimize
4. Collect feedback
5. Continuous improvement

## Maintenance:
- Regular security updates
- Database optimization
- AI model retraining
- Feature enhancements
- User support

---

**END OF AI CODING AGENT INSTRUCTIONS**