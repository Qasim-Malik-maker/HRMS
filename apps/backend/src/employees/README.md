# Employee Management Module

Complete employee management system with CRUD operations, file uploads, search, filtering, and bulk operations.

## Features

- ✅ Create employee with auto-generated employee code
- ✅ Auto-create user account with default password
- ✅ Auto-create default leave balance
- ✅ Full CRUD operations
- ✅ File uploads (documents, photos) - Local storage (S3/MinIO ready)
- ✅ Advanced search and filtering
- ✅ Pagination support
- ✅ Employee directory
- ✅ Organization hierarchy
- ✅ Bulk import
- ✅ Soft delete
- ✅ Audit logging
- ✅ Welcome emails

## API Endpoints

### Employee Management

- `POST /api/employees` - Create new employee (HR/Admin only)
- `GET /api/employees` - List all employees (with pagination, filters, search)
- `GET /api/employees/:id` - Get employee details
- `PATCH /api/employees/:id` - Update employee (HR/Admin only)
- `DELETE /api/employees/:id` - Soft delete employee (HR/Admin only)

### Employee Directory & Hierarchy

- `GET /api/employees/directory` - Employee directory (search by name, dept, designation)
- `GET /api/employees/hierarchy` - Organization hierarchy tree

### File Uploads

- `GET /api/employees/:id/documents` - Get employee documents
- `POST /api/employees/:id/documents` - Upload document (max 5MB, PDF/JPG/PNG)
- `POST /api/employees/:id/photo` - Upload employee photo (max 5MB, JPG/PNG)

## Usage Examples

### Create Employee

```bash
POST /api/employees
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+92-300-1234567",
  "cnic": "12345-1234567-1",
  "joiningDate": "2024-01-15",
  "employmentType": "PERMANENT",
  "departmentId": "uuid",
  "designationId": "uuid",
  "managerId": "uuid",
  "contacts": [
    {
      "type": "PRIMARY",
      "phone": "+92-300-1234567",
      "email": "john.doe@example.com",
      "isPrimary": true
    }
  ],
  "addresses": [
    {
      "type": "PRESENT",
      "addressLine1": "123 Main Street",
      "city": "Karachi",
      "country": "Pakistan"
    }
  ],
  "emergencyContacts": [
    {
      "name": "Jane Doe",
      "relationship": "Spouse",
      "phone": "+92-300-7654321",
      "isPrimary": true
    }
  ]
}
```

### Search & Filter Employees

```bash
GET /api/employees?search=John&departmentId=uuid&status=ACTIVE&page=1&limit=20&sortBy=firstName&sortOrder=asc
```

### Upload Document

```bash
POST /api/employees/:id/documents
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file>
type: RESUME
```

### Upload Photo

```bash
POST /api/employees/:id/photo
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <image>
```

## Auto-Generated Features

When creating an employee:

1. **Employee Code**: Auto-generated (EMP-0001, EMP-0002, etc.)
2. **User Account**: Auto-created with default password
3. **Leave Balance**: Auto-created for current year (pro-rated based on joining date)
4. **Welcome Email**: Sent with login credentials

## Permissions

- `employee:create` - Create employees
- `employee:read` - View employees
- `employee:update` - Update employees
- `employee:delete` - Delete employees

## File Storage

Currently supports local file storage. Ready for:
- AWS S3
- MinIO
- Other cloud storage providers

## Response Format

```json
{
  "data": {
    "id": "uuid",
    "employeeCode": "EMP-0001",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "department": {
      "id": "uuid",
      "name": "Engineering",
      "code": "ENG"
    },
    "designation": {
      "id": "uuid",
      "title": "Senior Software Engineer",
      "code": "SSE"
    },
    "manager": {
      "id": "uuid",
      "name": "Manager Name",
      "employeeCode": "EMP-0000"
    }
  },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

