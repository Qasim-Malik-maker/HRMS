# Department & Organization Module

Complete department and organization structure management with hierarchy and org chart support.

## Features

- ✅ Department CRUD operations
- ✅ Nested departments (parent-child relationship)
- ✅ Department head assignment
- ✅ Employee count per department
- ✅ Designation management
- ✅ Organization hierarchy (tree structure)
- ✅ Organization chart (employee hierarchy)
- ✅ Circular reference prevention
- ✅ Soft delete with validation
- ✅ Audit logging

## API Endpoints

### Departments

- `POST /api/departments` - Create department (HR/Admin)
- `GET /api/departments` - List all departments
- `GET /api/departments/:id` - Get department details
- `PATCH /api/departments/:id` - Update department (HR/Admin)
- `DELETE /api/departments/:id` - Delete department (HR/Admin)
- `GET /api/departments/:id/employees` - Get employees in department

### Designations

- `POST /api/departments/designations` - Create designation (HR/Admin)
- `GET /api/departments/designations` - List all designations
- `GET /api/departments/designations/:id` - Get designation details
- `PATCH /api/departments/designations/:id` - Update designation (HR/Admin)
- `DELETE /api/departments/designations/:id` - Delete designation (HR/Admin)

### Organization

- `GET /api/departments/organization/hierarchy` - Get department hierarchy (tree)
- `GET /api/departments/organization/chart` - Get org chart (employee hierarchy)

## Usage Examples

### Create Department

```bash
POST /api/departments
Authorization: Bearer <token>
Content-Type: application/json

{
  "companyId": "uuid",
  "name": "Engineering",
  "code": "ENG",
  "description": "Engineering Department",
  "parentId": "uuid",  // Optional: parent department
  "headId": "uuid",    // Optional: department head
  "budget": 1000000,
  "isActive": true
}
```

### Create Nested Department

```bash
POST /api/departments
{
  "companyId": "uuid",
  "name": "Backend Engineering",
  "code": "BE",
  "parentId": "engineering-department-uuid"  // Parent: Engineering
}
```

### Get Hierarchy

```bash
GET /api/departments/organization/hierarchy?companyId=uuid

Response:
{
  "data": [
    {
      "id": "uuid",
      "name": "Engineering",
      "code": "ENG",
      "head": {
        "id": "uuid",
        "name": "John Doe",
        "employeeCode": "EMP-0001",
        "photo": "url",
        "designation": "Engineering Manager"
      },
      "employeeCount": 25,
      "children": [
        {
          "id": "uuid",
          "name": "Backend Engineering",
          "code": "BE",
          "head": null,
          "employeeCount": 10,
          "children": []
        }
      ]
    }
  ]
}
```

### Get Org Chart

```bash
GET /api/departments/organization/chart?companyId=uuid

Response:
{
  "data": [
    {
      "id": "uuid",
      "name": "CEO Name",
      "employeeCode": "EMP-0001",
      "photo": "url",
      "designation": "Chief Executive Officer",
      "children": [
        {
          "id": "uuid",
          "name": "CTO Name",
          "employeeCode": "EMP-0002",
          "designation": "Chief Technology Officer",
          "children": [
            {
              "id": "uuid",
              "name": "Employee Name",
              "employeeCode": "EMP-0003",
              "designation": "Senior Engineer",
              "children": []
            }
          ]
        }
      ]
    }
  ]
}
```

## Features

### Nested Departments
- Support for unlimited nesting levels
- Parent-child relationships
- Automatic circular reference detection
- Tree structure building

### Department Head
- Assign employee as department head
- Department head appears in hierarchy
- Can be updated or removed

### Employee Count
- Automatic count of active employees
- Includes count in department details
- Shows in hierarchy view

### Designation Management
- Create designations per department
- Min/max salary ranges
- Required experience levels
- Employee count per designation

### Validation
- Cannot delete department with children
- Cannot delete department with employees
- Cannot delete designation with employees
- Prevents circular references in hierarchy

## Permissions

- `department:create` - Create departments
- `department:read` - View departments
- `department:update` - Update departments
- `department:delete` - Delete departments
- `designation:create` - Create designations
- `designation:read` - View designations
- `designation:update` - Update designations
- `designation:delete` - Delete designations
- `organization:read` - View organization structure

## Response Format

### Department Response
```json
{
  "id": "uuid",
  "name": "Engineering",
  "code": "ENG",
  "description": "Engineering Department",
  "company": {
    "id": "uuid",
    "name": "Company Name"
  },
  "parent": {
    "id": "uuid",
    "name": "Parent Department",
    "code": "PARENT"
  },
  "head": {
    "id": "uuid",
    "name": "John Doe",
    "employeeCode": "EMP-0001"
  },
  "budget": 1000000,
  "employeeCount": 25,
  "childrenCount": 2,
  "isActive": true
}
```

