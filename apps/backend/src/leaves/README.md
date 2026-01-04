# Leave Management Module

Complete leave management system with approval workflow, balance tracking, and holiday management.

## Features

- ✅ Leave application with validation
- ✅ Leave balance tracking (auto-calculated)
- ✅ Multi-level approval workflow
- ✅ Leave types management
- ✅ Holiday management
- ✅ Leave policies (min notice, max consecutive days, etc.)
- ✅ Overlap detection
- ✅ Carry forward rules
- ✅ Pro-rated leave for mid-year joiners
- ✅ Email notifications
- ✅ Team leave view (for managers)
- ✅ Leave cancellation with balance refund

## API Endpoints

### Leave Requests

- `POST /api/leaves` - Apply for leave
- `GET /api/leaves` - Get my leave requests
- `GET /api/leaves/balance` - Get my leave balance
- `GET /api/leaves/pending-approvals` - Get leaves pending my approval (managers)
- `GET /api/leaves/team` - Get team leaves (managers)
- `GET /api/leaves/:id` - Get leave request details
- `PATCH /api/leaves/:id` - Update leave request (only if pending)
- `DELETE /api/leaves/:id` - Cancel leave request
- `POST /api/leaves/:id/approve` - Approve leave (managers)
- `POST /api/leaves/:id/reject` - Reject leave (managers)

### Leave Types

- `POST /api/leave-types` - Create leave type (HR/Admin)
- `GET /api/leave-types` - List all leave types
- `GET /api/leave-types/:id` - Get leave type details
- `PATCH /api/leave-types/:id` - Update leave type (HR/Admin)
- `DELETE /api/leave-types/:id` - Delete leave type (HR/Admin)

### Holidays

- `POST /api/holidays` - Create holiday (HR/Admin)
- `GET /api/holidays` - List all holidays
- `GET /api/holidays/upcoming` - Get upcoming holidays
- `GET /api/holidays/:id` - Get holiday details
- `PATCH /api/holidays/:id` - Update holiday (HR/Admin)
- `DELETE /api/holidays/:id` - Delete holiday (HR/Admin)

## Usage Examples

### Apply for Leave

```bash
POST /api/leaves
Authorization: Bearer <token>
Content-Type: application/json

{
  "leaveTypeId": "uuid",
  "startDate": "2024-02-01",
  "endDate": "2024-02-05",
  "isHalfDay": false,
  "reason": "Family vacation",
  "attachment": "https://example.com/medical-cert.pdf"
}
```

### Get Leave Balance

```bash
GET /api/leaves/balance
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "leaveType": {
        "id": "uuid",
        "name": "Annual Leave",
        "code": "ANNUAL",
        "maxDays": 30
      },
      "totalDays": 30,
      "usedDays": 5,
      "availableDays": 25,
      "carryForward": 0,
      "encashed": 0
    }
  ]
}
```

### Approve Leave

```bash
POST /api/leaves/:id/approve
Authorization: Bearer <token>
Content-Type: application/json

{
  "comment": "Approved"
}
```

### Reject Leave

```bash
POST /api/leaves/:id/reject
Authorization: Bearer <token>
Content-Type: application/json

{
  "comment": "Insufficient team coverage during this period"
}
```

## Approval Workflow

1. **Employee applies for leave**
   - System checks leave balance
   - Validates against leave policies
   - Checks for overlapping leaves

2. **Manager receives notification**
   - Email sent to manager
   - Appears in pending approvals

3. **Manager approves/rejects**
   - If approved: Leave balance deducted
   - If rejected: Employee notified with reason

4. **Multi-level approval** (if configured)
   - Manager → HR → Admin
   - All levels must approve

## Leave Balance Calculation

- **Pro-rated for mid-year joiners**: Based on months remaining in year
- **Carry forward**: Configurable per leave type
- **Auto-created**: When employee is created
- **Auto-updated**: When leave is approved/cancelled

## Leave Policies

- **Minimum notice days**: Required days before leave start
- **Maximum consecutive days**: Max days in single request
- **Team leave limit**: Max people on leave same day
- **Block dates**: Date ranges where leave not allowed
- **Documentation required**: For certain leave types

## Validation Rules

- Start date cannot be in the past
- End date must be after start date
- Sufficient leave balance required
- No overlapping leaves
- Minimum notice period check
- Max consecutive days check

## Permissions

- `leave:create` - Apply for leave
- `leave:read` - View leaves
- `leave:update` - Update own leaves
- `leave:delete` - Cancel own leaves
- `leave:approve` - Approve/reject leaves (managers)
- `leave-type:create` - Create leave types (HR/Admin)
- `leave-type:read` - View leave types
- `leave-type:update` - Update leave types (HR/Admin)
- `leave-type:delete` - Delete leave types (HR/Admin)
- `holiday:create` - Create holidays (HR/Admin)
- `holiday:read` - View holidays
- `holiday:update` - Update holidays (HR/Admin)
- `holiday:delete` - Delete holidays (HR/Admin)

## Response Format

```json
{
  "id": "uuid",
  "employee": {
    "id": "uuid",
    "name": "John Doe",
    "employeeCode": "EMP-0001",
    "email": "john@example.com",
    "department": {
      "id": "uuid",
      "name": "Engineering"
    }
  },
  "leaveType": {
    "id": "uuid",
    "name": "Annual Leave",
    "code": "ANNUAL"
  },
  "startDate": "2024-02-01",
  "endDate": "2024-02-05",
  "totalDays": 5,
  "isHalfDay": false,
  "reason": "Family vacation",
  "status": "PENDING",
  "approvals": [
    {
      "id": "uuid",
      "level": 1,
      "status": "PENDING",
      "comment": null,
      "approvedAt": null
    }
  ],
  "createdAt": "2024-01-20T10:00:00Z"
}
```

