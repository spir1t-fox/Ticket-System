# FlowDesk - Setup Instructions

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v14 or higher)
- Java 17 or higher
- Maven 3.6 or higher
- Firebase project with Firestore enabled

### Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project named "flowdesk-ticketing"
   - Enable Firestore Database
   - Select "Start in test mode" for development

2. **Get Service Account Key**
   - Go to Project Settings → Service Accounts
   - Click "Generate new private key"
   - Download the JSON file
   - Replace the content in `backend/src/main/resources/firebase-service-account.json`

3. **Update Firebase Configuration**
   - Copy your Project ID from Firebase Console
   - Update `backend/src/main/resources/application.properties`:
     ```properties
     firebase.project.id=YOUR_PROJECT_ID
     firebase.database.url=https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com
     ```

### Backend Setup

1. **Navigate to Backend Directory**
   ```bash
   cd backend
   ```

2. **Build and Run**
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

   The backend will start on `http://localhost:8080`

### Frontend Setup

1. **Navigate to Frontend Directory**
   ```bash
   cd frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000`

## 🔐 Default Users

For testing purposes, you can create these users manually in Firestore:

### Employee User
```json
{
  "userId": "employee001",
  "email": "employee@flowdesk.com",
  "name": "John Employee",
  "role": "EMPLOYEE",
  "department": "Engineering",
  "password": "$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iYqiSfFDYZt/I5/BFnhkSLsVBDSC" // "password"
}
```

### Admin User
```json
{
  "userId": "admin001", 
  "email": "admin@flowdesk.com",
  "name": "Admin User",
  "role": "ADMIN",
  "department": "IT Support",
  "password": "$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iYqiSfFDYZt/I5/BFnhkSLsVBDSC" // "password"
}
```

## 📋 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/register` - User registration

### Tickets
- `GET /api/tickets` - Get tickets (filtered by user role)
- `POST /api/tickets` - Create new ticket
- `GET /api/tickets/{id}` - Get specific ticket
- `PUT /api/tickets/{id}/status` - Update ticket status (Admin only)
- `PUT /api/tickets/{id}/assign` - Assign ticket (Admin only)
- `GET /api/tickets/{id}/history` - Get ticket history

### Users
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile

### Admin Reports
- `GET /api/admin/reports/dashboard` - Dashboard statistics
- `GET /api/admin/reports/tickets` - Detailed ticket reports

## 🗄️ Database Collections

### users
```json
{
  "userId": "string",
  "email": "string", 
  "name": "string",
  "role": "EMPLOYEE|ADMIN",
  "department": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### tickets
```json
{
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
```

### ticket_history
```json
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
```

## 🧪 Testing

### Test the Application

1. **Login**
   - Navigate to `http://localhost:3000`
   - Use employee@flowdesk.com / password (Employee)
   - Or admin@flowdesk.com / password (Admin)

2. **Employee Features**
   - View dashboard with personal ticket statistics
   - Raise new tickets
   - View ticket status and history

3. **Admin Features**
   - View all tickets in system
   - Update ticket status
   - View dashboard statistics
   - Generate reports

## 🔧 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend is running on port 8080
   - Check CORS configuration in `SecurityConfig.java`

2. **Firebase Connection Issues**
   - Verify service account key is correctly placed
   - Check Firebase project ID in application.properties
   - Ensure Firestore is enabled in Firebase Console

3. **Authentication Issues**
   - Check JWT secret in application.properties
   - Verify user exists in Firestore with correct password hash

4. **Database Issues**
   - Ensure Firestore security rules allow access
   - Check collection names match exactly

### Debug Mode

Enable debug logging by adding to `application.properties`:
```properties
logging.level.com.flowdesk=DEBUG
logging.level.org.springframework.security=DEBUG
```

## 📚 Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://reactjs.org/docs/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
