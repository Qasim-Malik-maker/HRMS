# Payroll Management Module

Complete payroll management system with salary calculation, tax computation, PDF generation, and loan management.

## Features

- ✅ Automated payroll processing
- ✅ Salary calculation (base + allowances - deductions)
- ✅ Tax computation (based on tax slabs)
- ✅ Payslip PDF generation
- ✅ Email payslip delivery
- ✅ Salary components management (allowances & deductions)
- ✅ Loan management (application, approval, EMI tracking)
- ✅ Attendance-based pro-rating
- ✅ Multiple calculation types (fixed, percentage)
- ✅ Tax slab configuration
- ✅ Loan repayment schedule
- ✅ Audit logging

## API Endpoints

### Payroll

- `POST /api/payroll/process` - Process payroll for employees (HR/Admin)
- `POST /api/payroll` - Create payroll record (HR/Admin)
- `GET /api/payroll` - Get all payroll records
- `GET /api/payroll/my-payrolls` - Get my payroll records
- `GET /api/payroll/:id` - Get payroll by ID
- `GET /api/payroll/:id/payslip` - Generate payslip PDF

### Salary Components

- `POST /api/salary-components` - Create salary component (HR/Admin)
- `GET /api/salary-components` - List all components
- `GET /api/salary-components/:id` - Get component details
- `PATCH /api/salary-components/:id` - Update component (HR/Admin)
- `DELETE /api/salary-components/:id` - Delete component (HR/Admin)
- `POST /api/salary-components/:componentId/assign/:employeeId` - Assign to employee
- `DELETE /api/salary-components/:componentId/remove/:employeeId` - Remove from employee

### Loans

- `POST /api/loans/:employeeId` - Apply for loan
- `GET /api/loans` - Get all loans (HR/Admin)
- `GET /api/loans/my-loans` - Get my loans
- `GET /api/loans/:id` - Get loan details
- `PATCH /api/loans/:id` - Update loan (only if pending)
- `POST /api/loans/:id/approve` - Approve loan (HR/Admin)
- `POST /api/loans/:id/reject` - Reject loan (HR/Admin)
- `POST /api/loans/repayments/:repaymentId/record` - Record repayment (HR/Admin)

## Usage Examples

### Process Payroll

```bash
POST /api/payroll/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "employeeIds": ["uuid1", "uuid2"],
  "month": 1,
  "year": 2024
}
```

### Create Salary Component

```bash
POST /api/salary-components
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "House Rent Allowance",
  "code": "HRA",
  "type": "ALLOWANCE",
  "calculationType": "PERCENTAGE",
  "percentage": 40,
  "isTaxable": true,
  "isActive": true
}
```

### Apply for Loan

```bash
POST /api/loans/:employeeId
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 100000,
  "loanType": "PERSONAL",
  "tenure": 12,
  "purpose": "Home renovation"
}
```

### Approve Loan

```bash
POST /api/loans/:id/approve
Authorization: Bearer <token>
Content-Type: application/json

{
  "approvedAmount": 100000
}
```

## Payroll Calculation Flow

1. **Base Salary**: Employee's base salary
2. **Allowances**: 
   - Fixed amount or percentage of base salary
   - Examples: HRA, Transport Allowance, Medical Allowance
3. **Deductions**:
   - Fixed amount or percentage
   - Examples: PF, ESI, Professional Tax
   - Loan EMIs (if any)
4. **Gross Salary**: Base Salary + Allowances - Deductions
5. **Tax Calculation**: Based on tax slabs
6. **Net Salary**: Gross Salary - Tax
7. **Pro-rating**: Based on attendance days / working days

## Tax Calculation

Tax is calculated based on configured tax slabs:
- Each slab has min income, max income, and rate
- Tax is calculated progressively
- Example:
  - 0-250000: 0%
  - 250001-500000: 5%
  - 500001-1000000: 20%
  - Above 1000000: 30%

## Loan Management

### Loan Types
- PERSONAL
- HOME
- VEHICLE
- EDUCATION
- MEDICAL

### Loan Features
- EMI calculation (with interest)
- Repayment schedule (auto-generated on approval)
- Automatic deduction from salary
- Payment tracking
- Balance tracking

### EMI Calculation
```
EMI = (P × r × (1 + r)^n) / ((1 + r)^n - 1)
Where:
P = Principal amount
r = Monthly interest rate
n = Number of months (tenure)
```

## Salary Components

### Types
- **ALLOWANCE**: Added to salary (HRA, Transport, etc.)
- **DEDUCTION**: Deducted from salary (PF, ESI, etc.)

### Calculation Types
- **FIXED**: Fixed amount per month
- **PERCENTAGE**: Percentage of base salary

### Taxability
- Components can be marked as taxable or non-taxable
- Non-taxable components reduce taxable income

## Permissions

- `payroll:create` - Process/create payroll (HR/Admin)
- `payroll:read` - View payroll
- `salary-component:create` - Create components (HR/Admin)
- `salary-component:read` - View components
- `salary-component:update` - Update/assign components (HR/Admin)
- `salary-component:delete` - Delete components (HR/Admin)
- `loan:create` - Apply for loan
- `loan:read` - View loans
- `loan:update` - Update own loans
- `loan:approve` - Approve/reject loans (HR/Admin)

## Response Format

### Payroll Response
```json
{
  "id": "uuid",
  "employee": {
    "id": "uuid",
    "name": "John Doe",
    "employeeCode": "EMP-0001"
  },
  "month": "2024-01-01",
  "baseSalary": 50000,
  "allowances": {
    "total": 20000,
    "breakdown": [
      {
        "name": "HRA",
        "amount": 20000,
        "type": "ALLOWANCE"
      }
    ]
  },
  "deductions": {
    "total": 5000,
    "breakdown": [
      {
        "name": "PF",
        "amount": 5000,
        "type": "DEDUCTION"
      }
    ]
  },
  "grossSalary": 65000,
  "tax": {
    "total": 5000,
    "breakdown": [
      {
        "slab": "500001-1000000",
        "rate": "20%",
        "taxableAmount": 25000,
        "tax": 5000
      }
    ]
  },
  "netSalary": 60000,
  "attendanceDays": 22,
  "workingDays": 22,
  "payslipUrl": "/payslips/uuid.pdf"
}
```

### Loan Response
```json
{
  "id": "uuid",
  "employee": {
    "id": "uuid",
    "name": "John Doe",
    "employeeCode": "EMP-0001"
  },
  "amount": 100000,
  "approvedAmount": 100000,
  "loanType": "PERSONAL",
  "tenure": 12,
  "interestRate": 12,
  "emiAmount": 8884.88,
  "paidAmount": 0,
  "remainingAmount": 100000,
  "purpose": "Home renovation",
  "status": "APPROVED",
  "repayments": [
    {
      "id": "uuid",
      "dueDate": "2024-02-01",
      "amount": 8884.88,
      "paidDate": null,
      "status": "PENDING"
    }
  ]
}
```

