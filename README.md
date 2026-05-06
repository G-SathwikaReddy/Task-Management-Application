# 📋 Task Management Application with Role-Based Access Control (RBAC)

A comprehensive task management system with authentication, role-based access control, project management, and task tracking features.

## 🎯 Features

### 1. **User Authentication**
- Sign up & Login with email and password
- Role selection during signup (Admin/Member)
- Session persistence with localStorage

### 2. **Role-Based Access Control (RBAC)**

#### Admin Permissions:
✅ Create and manage projects
✅ Add team members to projects
✅ Create and assign tasks
✅ View all project and task data
✅ Delete tasks
✅ Monitor team progress

#### Member Permissions:
✅ View assigned tasks
✅ Update task status (To Do → In Progress → Done)
✅ View project details
❌ Cannot create projects
❌ Cannot delete tasks
❌ Cannot manage team members

### 3. **Project Management**
- Create projects with name and description
- Add team members to projects
- View all projects and their details
- Track project creation date

### 4. **Task Management**
- Create tasks with:
  - Title and description
  - Assigned user
  - Project association
  - Deadline
  - Status (To Do / In Progress / Done)
- Update task status
- Filter tasks by status
- View task details and metadata
- Delete tasks (Admin only)

### 5. **Dashboard**
- Quick overview of task statistics
- Total tasks count
- Completed tasks count
- Pending tasks count
- Overdue tasks count
- Progress bar visualization
- Role information display
- Quick tips based on user role

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 14+
- pip (Python package manager)
- npm (Node package manager)

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Create a virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies:**
```bash
pip install fastapi uvicorn sqlalchemy
```

4. **Run the backend server:**
```bash
uvicorn main:app --reload --port 8000
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Run the frontend development server:**
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (or the port shown in terminal)

## 📋 API Endpoints

### Authentication
- `POST /auth/signup` - Create new account
- `POST /auth/login` - Login to account

### Projects
- `POST /projects` - Create project (Admin only)
- `GET /projects` - Get all projects
- `GET /projects/{project_id}` - Get project details
- `POST /projects/{project_id}/members` - Add member (Admin only)
- `GET /projects/{project_id}/members` - Get project members

### Tasks
- `POST /tasks` - Create task (Admin only)
- `GET /tasks` - Get all tasks
- `GET /tasks/user/{user_id}` - Get user's tasks
- `GET /tasks/project/{project_id}` - Get project's tasks
- `PUT /tasks/{task_id}` - Update task status
- `DELETE /tasks/{task_id}` - Delete task (Admin only)

### Dashboard
- `GET /dashboard/stats/{user_id}` - Get dashboard statistics

## 🔐 How RBAC Works

When you log in, the system:
1. Verifies your credentials
2. Retrieves your role (Admin or Member)
3. Controls what features/buttons are visible based on your role
4. Enforces permissions on backend endpoints

### Example Scenarios

**Admin User:**
```
1. Logs in → Dashboard shows "Create Project" button
2. Creates a project "Website Development"
3. Adds users to the project
4. Creates tasks and assigns to team members
5. Monitors team progress from dashboard
6. Can delete any task
```

**Member User:**
```
1. Logs in → Dashboard shows their assigned tasks
2. Views tasks assigned to them
3. Updates task status as they work
4. Cannot create projects or assign tasks
5. Cannot delete any tasks
6. Sees dashboard with their personal statistics
```

## 🎨 UI Components

### Main Pages

1. **Authentication Pages**
   - Clean login form
   - Signup form with role selection
   - Gradient backgrounds
   - Error messages

2. **Dashboard**
   - Status cards (Total, Completed, Pending, Overdue)
   - Progress visualization
   - Role information display
   - Quick tips

3. **Projects**
   - Project creation form (Admin)
   - Project cards with details
   - Add members functionality (Admin)
   - Project filtering

4. **Tasks**
   - Task creation form (Admin)
   - Task cards with status
   - Status update dropdown
   - Task filtering by status
   - Task deletion (Admin)

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🎨 Color Scheme

- **Primary Gradient:** Purple (#667eea) to Pink (#764ba2)
- **Status Colors:**
  - To Do: Red (#e74c3c)
  - In Progress: Orange (#f39c12)
  - Done: Green (#2ecc71)

## 📝 Test Scenarios

### Scenario 1: Admin Creates Project and Assigns Tasks
1. Admin signs up with role "Admin"
2. Admin creates a project "Website Development"
3. Admin adds members by user ID
4. Admin creates tasks and assigns to members
5. Monitor progress on dashboard

### Scenario 2: Member Works on Assigned Tasks
1. Member signs up with role "Member"
2. Member logs in
3. Member sees assigned tasks
4. Member updates task status
5. Sees progress on dashboard

### Scenario 3: RBAC Enforcement
1. Member tries to access create project button → Hidden (not visible)
2. Member tries to create task via API → Gets 403 Forbidden
3. Member tries to delete task → Gets 403 Forbidden
4. Member can only update their own tasks

## 🐛 Troubleshooting

### Backend Issues
- Ensure FastAPI is running on port 8000
- Check database connectivity
- Verify CORS configuration

### Frontend Issues
- Clear browser cache
- Check if backend is running
- Verify API endpoint in `src/api.js`
- Check browser console for errors

## 📚 Project Structure

```
backend/
  ├── main.py         # FastAPI application
  ├── models.py       # SQLAlchemy models
  ├── schemas.py      # Pydantic schemas
  ├── crud.py         # Database operations
  └── database.py     # Database configuration

frontend/
  ├── src/
  │   ├── App.jsx              # Main app component
  │   ├── login.jsx            # Login form
  │   ├── signup.jsx           # Signup form
  │   ├── dashboard.jsx        # Dashboard page
  │   ├── projects.jsx         # Projects page
  │   ├── tasks.jsx            # Tasks page
  │   ├── api.js               # API configuration
  │   ├── App.css              # Main styles
  │   ├── auth.css             # Auth page styles
  │   ├── dashboard.css        # Dashboard styles
  │   ├── projects.css         # Projects styles
  │   └── tasks.css            # Tasks styles
  ├── index.html
  ├── package.json
  └── vite.config.js
```

## 🔒 Security Considerations

1. **CORS:** Backend allows frontend requests from localhost
2. **RBAC:** Backend enforces role-based permissions
3. **Passwords:** Stored in database (in production, use hashing)
4. **Sessions:** Stored in localStorage (use JWT tokens in production)

## 🚀 Future Enhancements

- [ ] JWT Token authentication
- [ ] Password hashing with bcrypt
- [ ] Email verification
- [ ] Task comments and attachments
- [ ] Task priority levels
- [ ] Team member notifications
- [ ] Advanced filtering and search
- [ ] Export reports
- [ ] Mobile app

## 📄 License

This project is open source and available under the MIT License.

## 👥 Support

For issues or questions, please check the console logs and error messages displayed in the UI.

---

**Built with React, FastAPI, and SQLAlchemy** 🚀
