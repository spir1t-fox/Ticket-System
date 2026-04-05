# Database Schema - Firebase Firestore

## 📋 Overview

FlowDesk uses Firebase Firestore as its database with three main collections: `users`, `tickets`, and `ticket_history`. This document explains the purpose of each collection and their relationships.

## 🔐 Collection: users

### Purpose
Stores user information and authentication details for both employees and IT support admins.

### Schema
```json
{
  "userId": "string",           // Unique identifier (Firebase Auth UID)
  "email": "string",            // User email address
  "name": "string",             // Full name
  "role": "EMPLOYEE|ADMIN",     // User role for access control
  "department": "string",       // Department name
  "createdAt": "timestamp",     // Account creation time
  "updatedAt": "timestamp"      // Last profile update time
}
```

### Why It Exists
- **Authentication**: Links to Firebase Auth for secure login
- **Authorization**: Determines what features users can access
- **User Management**: Stores profile information for the system
- **Department Tracking**: Helps in ticket assignment and reporting

## 🎫 Collection: tickets

### Purpose
Central collection for all support tickets raised by employees and managed by IT support.

### Schema
```json
{
  "ticketId": "string",         // Unique ticket identifier
  "title": "string",            // Brief ticket title
  "description": "string",      // Detailed problem description
  "category": "string",         // Ticket category (Hardware, Software, Network, etc.)
  "priority": "LOW|MEDIUM|HIGH", // Urgency level
  "status": "OPEN|IN_PROGRESS|RESOLVED|CLOSED", // Current ticket status
  "raisedBy": "string",         // Reference to users.userId
  "assignedTo": "string",       // Reference to users.userId (IT admin)
  "createdAt": "timestamp",     // Ticket creation time
  "updatedAt": "timestamp",     // Last modification time
  "resolvedAt": "timestamp"     // Resolution completion time (optional)
}
```

### Why It Exists
- **Ticket Tracking**: Central repository for all support requests
- **Status Management**: Tracks ticket lifecycle from creation to resolution
- **Assignment**: Links tickets to IT support staff
- **Prioritization**: Helps IT team manage urgent issues first
- **Reporting**: Provides data for analytics and performance metrics

## 📊 Collection: ticket_history

### Purpose
Maintains an audit trail of all actions performed on tickets for transparency and accountability.

### Schema
```json
{
  "historyId": "string",        // Unique history entry identifier
  "ticketId": "string",         // Reference to tickets.ticketId
  "action": "CREATED|UPDATED|ASSIGNED|RESOLVED|CLOSED", // Action type
  "description": "string",      // Human-readable description of the action
  "performedBy": "string",      // Reference to users.userId
  "timestamp": "timestamp",     // When the action occurred
  "previousStatus": "string",   // Previous ticket status (optional)
  "newStatus": "string"         // New ticket status (optional)
}
```

### Why It Exists
- **Audit Trail**: Complete history of all ticket modifications
- **Accountability**: Tracks who performed what action and when
- **Transparency**: Employees can see what happened to their tickets
- **Debugging**: Helps troubleshoot issues with ticket processing
- **Compliance**: Provides records for organizational requirements

## 🔗 Collection Relationships

### users ↔ tickets (One-to-Many)
- **Relationship**: One user can raise multiple tickets
- **Implementation**: `tickets.raisedBy` references `users.userId`
- **Purpose**: Links tickets to the employees who created them
- **Benefits**: Enables user-specific ticket views and history

### users ↔ tickets (One-to-Many - Assignment)
- **Relationship**: One admin can be assigned multiple tickets
- **Implementation**: `tickets.assignedTo` references `users.userId`
- **Purpose**: Links tickets to IT support staff
- **Benefits**: Enables workload tracking and performance metrics

### tickets ↔ ticket_history (One-to-Many)
- **Relationship**: One ticket can have multiple history entries
- **Implementation**: `ticket_history.ticketId` references `tickets.ticketId`
- **Purpose**: Tracks the complete lifecycle of each ticket
- **Benefits**: Provides comprehensive audit trail

### users ↔ ticket_history (One-to-Many)
- **Relationship**: One user can perform multiple actions
- **Implementation**: `ticket_history.performedBy` references `users.userId`
- **Purpose**: Tracks who performed what actions
- **Benefits**: Enables user activity tracking and accountability

## 📈 Data Flow Example

1. **Employee raises ticket**:
   - New document created in `tickets` collection
   - New history entry created in `ticket_history` with action "CREATED"

2. **Admin assigns ticket**:
   - `tickets.assignedTo` field updated
   - New history entry created with action "ASSIGNED"

3. **Admin updates status**:
   - `tickets.status` field updated
   - New history entry created with action "UPDATED"

4. **Admin resolves ticket**:
   - `tickets.status` set to "RESOLVED"
   - `tickets.resolvedAt` timestamp set
   - New history entry created with action "RESOLVED"

## 🔍 Indexing Strategy

For optimal performance, create these composite indexes:

1. **tickets collection**:
   - `raisedBy` + `createdAt` (for user ticket history)
   - `status` + `createdAt` (for admin dashboard)
   - `assignedTo` + `status` (for admin workload)
   - `priority` + `status` (for urgent tickets)

2. **ticket_history collection**:
   - `ticketId` + `timestamp` (for ticket timeline)
   - `performedBy` + `timestamp` (for user activity)

## 🛡️ Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can read tickets they raised or are assigned to
    match /tickets/{ticketId} {
      allow read: if request.auth != null && 
        (resource.data.raisedBy == request.auth.uid || 
         resource.data.assignedTo == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'ADMIN');
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (resource.data.assignedTo == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'ADMIN');
    }
    
    // Ticket history follows same rules as tickets
    match /ticket_history/{historyId} {
      allow read: if request.auth != null && 
        (get(/databases/$(database)/documents/tickets/$(resource.data.ticketId)).data.raisedBy == request.auth.uid ||
         get(/databases/$(database)/documents/tickets/$(resource.data.ticketId)).data.assignedTo == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'ADMIN');
      allow create: if request.auth != null;
    }
  }
}
```
