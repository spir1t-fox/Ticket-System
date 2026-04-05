# API Endpoints Documentation

## 🔐 Authentication Endpoints

### POST /api/auth/login
**Description**: Authenticate user and return JWT token

**Request Body**:
```json
{
  "email": "string",
  "password": "string"
}
```

**Response Body**:
```json
{
  "success": true,
  "data": {
    "token": "string",
    "user": {
      "userId": "string",
      "email": "string",
      "name": "string",
      "role": "EMPLOYEE|ADMIN",
      "department": "string"
    }
  },
  "message": "Login successful"
}
```

**Status Codes**:
- `200 OK`: Authentication successful
- `401 Unauthorized`: Invalid credentials
- `400 Bad Request`: Missing required fields

---

### POST /api/auth/logout
**Description**: Invalidate user session

**Headers**:
- `Authorization: Bearer <token>`

**Response Body**:
```json
{
  "success": true,
  "message": "Logout successful"
}
```

**Status Codes**:
- `200 OK`: Logout successful
- `401 Unauthorized`: Invalid token

---

## 👤 User Endpoints

### GET /api/users/profile
**Description**: Get current user profile

**Headers**:
- `Authorization: Bearer <token>`

**Response Body**:
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "email": "string",
    "name": "string",
    "role": "EMPLOYEE|ADMIN",
    "department": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
}
```

**Status Codes**:
- `200 OK`: Profile retrieved successfully
- `401 Unauthorized`: Invalid token

---

### PUT /api/users/profile
**Description**: Update user profile

**Headers**:
- `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "name": "string",
  "department": "string"
}
```

**Response Body**:
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "email": "string",
    "name": "string",
    "role": "EMPLOYEE|ADMIN",
    "department": "string",
    "updatedAt": "timestamp"
  },
  "message": "Profile updated successfully"
}
```

**Status Codes**:
- `200 OK`: Profile updated successfully
- `401 Unauthorized`: Invalid token
- `400 Bad Request`: Invalid data

---

## 🎫 Ticket Endpoints

### POST /api/tickets
**Description**: Create a new support ticket

**Headers**:
- `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "title": "string",
  "description": "string",
  "category": "string",
  "priority": "LOW|MEDIUM|HIGH"
}
```

**Response Body**:
```json
{
  "success": true,
  "data": {
    "ticketId": "string",
    "title": "string",
    "description": "string",
    "category": "string",
    "priority": "LOW|MEDIUM|HIGH",
    "status": "OPEN",
    "raisedBy": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  },
  "message": "Ticket created successfully"
}
```

**Status Codes**:
- `201 Created`: Ticket created successfully
- `401 Unauthorized`: Invalid token
- `400 Bad Request`: Invalid data

---

### GET /api/tickets
**Description**: Get tickets based on user role

**Headers**:
- `Authorization: Bearer <token>`

**Query Parameters**:
- `status` (optional): Filter by status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)
- `priority` (optional): Filter by priority (LOW, MEDIUM, HIGH)
- `page` (optional): Page number (default: 0)
- `size` (optional): Page size (default: 10)

**Response Body**:
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "ticketId": "string",
        "title": "string",
        "category": "string",
        "priority": "LOW|MEDIUM|HIGH",
        "status": "OPEN|IN_PROGRESS|RESOLVED|CLOSED",
        "raisedBy": "string",
        "assignedTo": "string",
        "createdAt": "timestamp",
        "updatedAt": "timestamp"
      }
    ],
    "page": 0,
    "size": 10,
    "totalElements": 25,
    "totalPages": 3
  }
}
```

**Status Codes**:
- `200 OK`: Tickets retrieved successfully
- `401 Unauthorized`: Invalid token

---

### GET /api/tickets/{ticketId}
**Description**: Get specific ticket details

**Headers**:
- `Authorization: Bearer <token>`

**Response Body**:
```json
{
  "success": true,
  "data": {
    "ticketId": "string",
    "title": "string",
    "description": "string",
    "category": "string",
    "priority": "LOW|MEDIUM|HIGH",
    "status": "OPEN|IN_PROGRESS|RESOLVED|CLOSED",
    "raisedBy": "string",
    "assignedTo": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp",
    "resolvedAt": "timestamp"
  }
}
```

**Status Codes**:
- `200 OK`: Ticket retrieved successfully
- `401 Unauthorized`: Invalid token
- `404 Not Found`: Ticket not found

---

### PUT /api/tickets/{ticketId}/status
**Description**: Update ticket status (Admin only)

**Headers**:
- `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "status": "IN_PROGRESS|RESOLVED|CLOSED",
  "comment": "string"
}
```

**Response Body**:
```json
{
  "success": true,
  "data": {
    "ticketId": "string",
    "status": "IN_PROGRESS|RESOLVED|CLOSED",
    "updatedAt": "timestamp"
  },
  "message": "Ticket status updated successfully"
}
```

**Status Codes**:
- `200 OK`: Status updated successfully
- `401 Unauthorized`: Invalid token
- `403 Forbidden`: User not authorized
- `404 Not Found`: Ticket not found

---

### PUT /api/tickets/{ticketId}/assign
**Description**: Assign ticket to admin (Admin only)

**Headers**:
- `Authorization: Bearer <token>`

**Request Body**:
```json
{
  "assignedTo": "string"
}
```

**Response Body**:
```json
{
  "success": true,
  "data": {
    "ticketId": "string",
    "assignedTo": "string",
    "updatedAt": "timestamp"
  },
  "message": "Ticket assigned successfully"
}
```

**Status Codes**:
- `200 OK`: Ticket assigned successfully
- `401 Unauthorized`: Invalid token
- `403 Forbidden`: User not authorized
- `404 Not Found`: Ticket not found

---

## 📊 Ticket History Endpoints

### GET /api/tickets/{ticketId}/history
**Description**: Get ticket history/audit trail

**Headers**:
- `Authorization: Bearer <token>`

**Response Body**:
```json
{
  "success": true,
  "data": [
    {
      "historyId": "string",
      "ticketId": "string",
      "action": "CREATED|UPDATED|ASSIGNED|RESOLVED|CLOSED",
      "description": "string",
      "performedBy": "string",
      "timestamp": "timestamp",
      "previousStatus": "string",
      "newStatus": "string"
    }
  ]
}
```

**Status Codes**:
- `200 OK`: History retrieved successfully
- `401 Unauthorized`: Invalid token
- `404 Not Found`: Ticket not found

---

## 📈 Admin Report Endpoints

### GET /api/admin/reports/dashboard
**Description**: Get dashboard statistics (Admin only)

**Headers**:
- `Authorization: Bearer <token>`

**Response Body**:
```json
{
  "success": true,
  "data": {
    "totalTickets": 150,
    "openTickets": 25,
    "inProgressTickets": 15,
    "resolvedTickets": 100,
    "closedTickets": 10,
    "averageResolutionTime": 48.5,
    "ticketsByPriority": {
      "HIGH": 30,
      "MEDIUM": 80,
      "LOW": 40
    },
    "ticketsByCategory": {
      "Hardware": 50,
      "Software": 70,
      "Network": 30
    }
  }
}
```

**Status Codes**:
- `200 OK`: Dashboard data retrieved successfully
- `401 Unauthorized`: Invalid token
- `403 Forbidden`: User not authorized

---

### GET /api/admin/reports/tickets
**Description**: Get detailed ticket reports (Admin only)

**Headers**:
- `Authorization: Bearer <token>`

**Query Parameters**:
- `startDate` (optional): Start date filter (YYYY-MM-DD)
- `endDate` (optional): End date filter (YYYY-MM-DD)
- `status` (optional): Filter by status
- `priority` (optional): Filter by priority
- `category` (optional): Filter by category

**Response Body**:
```json
{
  "success": true,
  "data": {
    "tickets": [
      {
        "ticketId": "string",
        "title": "string",
        "category": "string",
        "priority": "LOW|MEDIUM|HIGH",
        "status": "OPEN|IN_PROGRESS|RESOLVED|CLOSED",
        "raisedBy": "string",
        "assignedTo": "string",
        "createdAt": "timestamp",
        "resolvedAt": "timestamp",
        "resolutionTime": 48.5
      }
    ],
    "summary": {
      "totalTickets": 150,
      "averageResolutionTime": 48.5,
      "resolutionRate": 85.5
    }
  }
}
```

**Status Codes**:
- `200 OK`: Report data retrieved successfully
- `401 Unauthorized`: Invalid token
- `403 Forbidden`: User not authorized

---

## 🚨 Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "string",
    "message": "string",
    "details": "string"
  }
}
```

### Common Error Codes

- `AUTH_001`: Invalid authentication token
- `AUTH_002`: Token expired
- `AUTH_003`: Access denied
- `TICKET_001`: Ticket not found
- `TICKET_002`: Invalid ticket data
- `USER_001`: User not found
- `VALIDATION_001`: Request validation failed
- `SYSTEM_001`: Internal server error

---

## 🔒 Security Headers

All API responses include these security headers:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Cache-Control: no-cache, no-store, must-revalidate
Pragma: no-cache
Expires: 0
```

---

## 📝 Request/Response Examples

### Example 1: Employee creates a ticket

**Request**:
```bash
POST /api/tickets
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "Laptop not starting",
  "description": "My laptop is not turning on when I press the power button",
  "category": "Hardware",
  "priority": "HIGH"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "ticketId": "TKT-2024-001",
    "title": "Laptop not starting",
    "description": "My laptop is not turning on when I press the power button",
    "category": "Hardware",
    "priority": "HIGH",
    "status": "OPEN",
    "raisedBy": "user123",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "message": "Ticket created successfully"
}
```

### Example 2: Admin updates ticket status

**Request**:
```bash
PUT /api/tickets/TKT-2024-001/status
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "comment": "Investigating the hardware issue. Will check power supply and motherboard."
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "ticketId": "TKT-2024-001",
    "status": "IN_PROGRESS",
    "updatedAt": "2024-01-15T11:00:00Z"
  },
  "message": "Ticket status updated successfully"
}
```
