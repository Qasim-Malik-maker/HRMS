# Attendance Management Module

Complete attendance management system with clock in/out, shift management, calculations, and comprehensive reporting.

## Features

- ✅ Clock in/out with location (GPS)
- ✅ Optional photo capture
- ✅ Shift management
- ✅ Attendance calculations (present, absent, late, half-day, overtime)
- ✅ Grace period handling
- ✅ Break time deduction
- ✅ Manual attendance entry (HR/Admin)
- ✅ Attendance correction requests
- ✅ Monthly summary
- ✅ Comprehensive reports
- ✅ Geofencing support (structure ready)

## API Endpoints

### Attendance

- `POST /api/attendance/clock-in` - Clock in for the day
- `POST /api/attendance/clock-out` - Clock out for the day
- `GET /api/attendance/today` - Get today's attendance
- `GET /api/attendance/history` - Get attendance history
- `GET /api/attendance/summary/:month` - Get monthly summary
- `POST /api/attendance/manual-entry/:employeeId` - Manual entry (HR/Admin)
- `POST /api/attendance/:id/correction` - Request attendance correction

### Reports

- `GET /api/attendance/reports/daily` - Daily attendance report
- `GET /api/attendance/reports/monthly` - Monthly attendance report
- `GET /api/attendance/reports/late-arrivals` - Late arrivals report
- `GET /api/attendance/reports/absent` - Absent employees report

### Shifts

- `POST /api/shifts` - Create shift (HR/Admin)
- `GET /api/shifts` - List all shifts
- `GET /api/shifts/:id` - Get shift details
- `PATCH /api/shifts/:id` - Update shift (HR/Admin)
- `DELETE /api/shifts/:id` - Delete shift (HR/Admin)
- `POST /api/shifts/assign` - Assign shift to employees (HR/Admin)

## Usage Examples

### Clock In

```bash
POST /api/attendance/clock-in
Authorization: Bearer <token>
Content-Type: application/json

{
  "latitude": 24.8607,
  "longitude": 67.0011,
  "location": "Office Building, Floor 3",
  "deviceInfo": "iPhone 14 Pro",
  "ipAddress": "192.168.1.1",
  "photo": "https://example.com/photo.jpg"
}
```

### Clock Out

```bash
POST /api/attendance/clock-out
Authorization: Bearer <token>
Content-Type: application/json

{
  "notes": "Completed all tasks"
}
```

### Get Monthly Summary

```bash
GET /api/attendance/summary/2024-01

Response:
{
  "month": "2024-01",
  "workingDays": 22,
  "presentDays": 20,
  "absentDays": 1,
  "leaveDays": 1,
  "halfDays": 0,
  "lateArrivals": 3,
  "earlyDepartures": 0,
  "totalWorkHours": 160.5,
  "totalOvertimeHours": 5.5,
  "attendanceRate": "90.91%"
}
```

### Create Shift

```bash
POST /api/shifts
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "General Shift",
  "code": "GENERAL",
  "startTime": "09:00",
  "endTime": "18:00",
  "gracePeriod": 15,
  "breakDuration": 60,
  "description": "Standard office hours"
}
```

### Assign Shift to Employees

```bash
POST /api/shifts/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "employeeIds": ["uuid1", "uuid2"],
  "shiftId": "uuid",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31"
}
```

## Attendance Calculation

### Status Determination
- **PRESENT**: Work hours >= 8 hours
- **HALF_DAY**: Work hours >= 4 hours but < 8 hours
- **ABSENT**: Work hours < 4 hours or no clock in

### Late Arrival
- Checked against shift start time + grace period
- Marked as late if clock in is after threshold

### Early Departure
- Checked against shift end time
- Marked if clock out is more than 30 minutes early

### Overtime
- Calculated as: workHours - 8 (standard hours)
- Only positive values (no negative overtime)

### Break Time
- Automatically deducted from work hours
- Based on shift configuration

## Reports

### Daily Report
Shows attendance for a specific date:
- Total employees
- Present/Absent/On Leave count
- Late arrivals
- Individual records

### Monthly Report
Shows attendance summary for a month:
- Employee-wise breakdown
- Present/Absent/Leave days
- Total work hours
- Late arrivals count

### Late Arrivals Report
Lists all late arrivals in date range:
- Employee details
- Date and time
- Department information

### Absent Report
Lists all absent employees in date range:
- Employee details
- Date
- Department information

## Permissions

- `attendance:create` - Clock in/out
- `attendance:read` - View attendance
- `attendance:update` - Request corrections
- `shift:create` - Create shifts
- `shift:read` - View shifts
- `shift:update` - Update/assign shifts
- `shift:delete` - Delete shifts

## Response Format

```json
{
  "id": "uuid",
  "employeeId": "uuid",
  "employee": {
    "id": "uuid",
    "name": "John Doe",
    "employeeCode": "EMP-0001"
  },
  "date": "2024-01-15",
  "clockIn": "2024-01-15T09:00:00Z",
  "clockOut": "2024-01-15T18:00:00Z",
  "workHours": 8.5,
  "status": "PRESENT",
  "isLate": false,
  "isEarlyDeparture": false,
  "overtimeHours": 0.5,
  "location": {
    "latitude": 24.8607,
    "longitude": 67.0011,
    "address": "Office Building"
  }
}
```

