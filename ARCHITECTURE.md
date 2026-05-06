# 🏗️ Application Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    TASK MANAGEMENT APP                      │
└──────────────────┬──────────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
    ┌───▼────┐          ┌────▼────┐
    │Frontend │          │ Backend  │
    │(React)  │◄────────►│(FastAPI) │
    └────┬────┘  HTTP    └────┬─────┘
         │       JSON          │
         │                     │
    ┌────▼─────┐        ┌──────▼──────┐
    │localhost: │        │ localhost:  │
    │  5173     │        │   8000      │
    └───────────┘        └──────┬──────┘
                                │
                        ┌───────▼────────┐
                        │  SQLite DB     │
                        │ taskmanager.db │
                        └────────────────┘
```

---

## Frontend Architecture

### Component Structure

```
App.jsx (Main Router)
│
├── Authentication (No User)
│   ├── Login.jsx
│   └── Signup.jsx
│
└── Main App (User Logged In)
    ├── Navbar (Navigation)
    │   ├── Logo
    │   ├── Nav Buttons (Dashboard, Projects, Tasks)
    │   └── User Info + Logout
    │
    └── Main Content
        ├── Dashboard.jsx
        │   └── Stats Cards + Progress + Tips
        │
        ├── Projects.jsx
        │   └── Create Project (Admin) + Project Cards
        │
        └── Tasks.jsx
            └── Create Task (Admin) + Task Cards + Filtering
```

### State Management

```
App Component State:
├── user (Current user object)
│   ├── id
│   ├── name
│   ├── email
│   ├── role (Admin/Member)
│   └── token (optional)
│
├── currentPage (dashboard/projects/tasks)
│
└── localStorage
    └── user (persisted for reload)
```

### Data Flow

```
User Action (e.g., Login)
    ↓
Component (Login.jsx)
    ↓
API Call (axios POST /auth/login)
    ↓
Backend (FastAPI)
    ↓
Database Check
    ↓
Return User Data
    ↓
Frontend: setUser(userData)
    ↓
localStorage.setItem('user', JSON.stringify(userData))
    ↓
Redirect to Dashboard
```

### Component Permissions

```
Dashboard.jsx
├── Accessible by: Admin + Member
├── Shows: Personal or team stats based on role
└── Features: Stats cards, progress bar, role info

Projects.jsx
├── Accessible by: Admin + Member
├── Shows: All projects
├── Admin sees: Create button, Add members button, Delete buttons
└── Member sees: Project information only

Tasks.jsx
├── Accessible by: Admin + Member
├── Shows: All tasks or personal tasks based on role
├── Admin sees: Create button, Delete buttons, Assign fields
└── Member sees: Only assigned tasks, Status update dropdown
```

---

## Backend Architecture

### API Layer Structure

```
FastAPI Application (main.py)
│
├── Middleware
│   └── CORS (Allow frontend requests)
│
├── Routes
│   ├── Auth Routes (/auth/)
│   │   ├── POST /auth/signup
│   │   └── POST /auth/login
│   │
│   ├── Project Routes (/projects/)
│   │   ├── POST /projects (Admin only)
│   │   ├── GET /projects
│   │   ├── GET /projects/{id}
│   │   ├── POST /projects/{id}/members (Admin only)
│   │   └── GET /projects/{id}/members
│   │
│   ├── Task Routes (/tasks/)
│   │   ├── POST /tasks (Admin only)
│   │   ├── GET /tasks
│   │   ├── GET /tasks/user/{id}
│   │   ├── GET /tasks/project/{id}
│   │   ├── PUT /tasks/{id} (Admin or Owner)
│   │   └── DELETE /tasks/{id} (Admin only)
│   │
│   └── Dashboard Routes (/dashboard/)
│       └── GET /dashboard/stats/{id}
```

### Database Layer

```
Database Models (models.py)
│
├── User Table
│   ├── id (PK)
│   ├── name
│   ├── email (Unique)
│   ├── password
│   ├── role (Admin/Member)
│   ├── relationships:
│   │   ├── tasks (One-to-Many)
│   │   ├── created_projects (One-to-Many)
│   │   └── projects (Many-to-Many)
│   └── created_at
│
├── Project Table
│   ├── id (PK)
│   ├── name
│   ├── description
│   ├── created_by (FK → User.id)
│   ├── created_at
│   ├── relationships:
│   │   ├── created_by_user (FK)
│   │   ├── members (Many-to-Many)
│   │   └── tasks (One-to-Many)
│   └── ...
│
├── Task Table
│   ├── id (PK)
│   ├── title
│   ├── description
│   ├── status (To Do/In Progress/Done)
│   ├── deadline
│   ├── user_id (FK → User.id)
│   ├── project_id (FK → Project.id)
│   ├── created_at
│   └── relationships:
│       ├── assigned_user (FK)
│       └── project (FK)
│
└── ProjectMembers Table (Association)
    ├── user_id (FK → User.id) (PK)
    ├── project_id (FK → Project.id) (PK)
    └── (Many-to-Many relationship)
```

### CRUD Operations

```
crud.py - Database Operations

User Operations
├── create_user(db, user)
├── get_user(db, email)
└── get_user_by_id(db, user_id)

Project Operations
├── create_project(db, project, created_by)
├── get_projects(db)
├── get_project_by_id(db, project_id)
├── add_member_to_project(db, project_id, user_id)
└── get_project_members(db, project_id)

Task Operations
├── create_task(db, task, project_id)
├── get_tasks(db)
├── get_user_tasks(db, user_id)
├── get_project_tasks(db, project_id)
├── update_task_status(db, task_id, status)
└── delete_task(db, task_id)

Dashboard Operations
└── get_dashboard_stats(db, user_id)
    └── Calculates: total, completed, pending, overdue
```

---

## Request/Response Flow

### Example: User Logs In

```
FRONTEND                          BACKEND                         DATABASE
┌─────────────┐                                                  
│  login.jsx  │                                                  
└──────┬──────┘                                                  
       │ User clicks Login                                       
       │ email: "admin@example.com"                              
       │ password: "password123"                                 
       │                                                         
       ├──POST /auth/login──────────┐                            
       │                            ▼                            
       │                    ┌──────────────┐                     
       │                    │ main.py      │                     
       │                    │ login()      │                     
       │                    │ endpoint     │                     
       │                    └──────┬───────┘                     
       │                           │                             
       │                           ├──get_user()───┐             
       │                           │               ▼             
       │                           │        ┌─────────────┐      
       │                           │        │ Database    │      
       │                           │        │ users table │      
       │                           │        └──────┬──────┘      
       │                           │               │ SELECT WHERE
       │                           │               │ email = ?    
       │                           │               ▼             
       │                           │        User found           
       │                           │               │             
       │                           ├──────────────┬┘             
       │                           │              │              
       │                    ┌──────▼──────────┐   │              
       │                    │ Check password  │   │              
       │                    │ If match:       │   │              
       │                    │ return user +   │   │              
       │                    │ token          │   │              
       │                    └────────┬────────┘   │              
       │                             │            │              
       │◄──── {user: {...}, ─────────┘            │              
       │      token: "..."}                       │              
       │                                          │              
       ├─ localStorage.setItem()                  │              
       │– setUser(userData)                       │              
       │– navigate to Dashboard                   │              
       │                                          │              
       ▼                                          ▼              
    Dashboard loads                        Ready for requests
```

### Example: Admin Creates Task

```
FRONTEND                         BACKEND                    DATABASE
┌──────────┐                                              
│tasks.jsx │ Admin clicks "New Task"                     
└────┬─────┘ Fills form:                                 
     │ - Title: "Design homepage"                        
     │ - Project: 1                                      
     │ - Assign To: 2                                    
     │ - Deadline: 2024-12-25                           
     │                                                   
     ├──POST /tasks──────────┐                           
     │ {task_data}           │                           
     │ {user_id: 1}          │                           
     │                       ▼                           
     │                ┌──────────────┐                   
     │                │ main.py      │                   
     │                │ POST /tasks  │                   
     │                └────────┬─────┘                   
     │                         │                         
     │                         ├─ Check: Is Admin?       
     │                         │  Yes ✓                  
     │                         │                         
     │                         ├─ Check: Project exists? 
     │                         │  Yes ✓                  
     │                         │                         
     │                         ├──create_task()──┐       
     │                         │                 ▼       
     │                         │        ┌─────────────┐  
     │                         │        │ Database    │  
     │                         │        │ tasks table │  
     │                         │        └──────┬──────┘  
     │                         │               │ INSERT  
     │                         │               ▼         
     │                         │        Task created     
     │                         │               │         
     │                         ├───────────────┘         
     │                         │                         
     │                    ┌────▼──────────┐              
     │                    │ Return         │              
     │                    │ {task: {...}}  │              
     │                    └────────┬───────┘              
     │                             │                     
     │◄────────{task}──────────────┘                     
     │                                                   
     ├─ State.setTasks([...tasks, new])                  
     │– Show success message                             
     │– Refresh task list                               
     │                                                   
     ▼                                                   
  Task appears in list                            New task persisted
  User can see it immediately
```

---

## Role-Based Access Control Flow

### Permission Check Flow

```
Request Comes In
    ↓
Extract user_id from request
    ↓
Get user from database
    ↓
┌────────────────────────────────────┐
│ Check: Is this a protected route?  │
└────────────┬───────────────────────┘
             │
      ┌──────┴──────┐
      │   PUBLIC    │  PUBLIC
 /auth/signup        Route (no check)
 /auth/login            ▼
      │           Return response
      │
      │         ┌─────────────────────┐
      │         │ PROTECTED           │
      │         │ /projects (POST)     │
      │         │ /tasks (POST)        │
      │         │ etc.                 │
      │         └────────┬─────────────┘
      │                  │
      │          ┌───────▼────────┐
      │          │ Check role:    │
      │          │ Is Admin?       │
      │          └───┬─────────┬───┘
      │              │         │
      │            YES        NO
      │              │         │
      │              ▼         ▼
      │          ALLOW    DENY (403)
      │              │         │
      └──┬───────────┴──────────┴─┐
         │                        │
         ▼                        ▼
    Execute operation       Return Error
```

### Example: Member Tries to Delete Task

```
Member clicks Delete (not visible, so tries API directly)

POST /tasks/{id}/delete with user_id=3
    ↓
Backend receives request
    ↓
Get user (id=3) from database
    ↓
Check: Is User.role == "Admin"?
    ↓
User.role = "Member" ✗
    ↓
Response: 403 Forbidden
{
  "detail": "Only Admins can delete tasks"
}
    ↓
Frontend shows error alert
    ↓
Task remains intact
```

---

## Data Relationships

```
User ─────────────┬─────────────┐
                  │             │
          (One-to-Many)    (Many-to-Many)
                  │             │
                  ▼             ▼
              Task ◄────────── Project
              (assigned_user) (members)
              (creator)

Examples:
- User 1 (Admin) created Project 1
- Project 1 has members: User 2, User 3, User 4
- User 2 assigned: Task 1, Task 2
- User 3 assigned: Task 3
- User 4 assigned: Task 1, Task 4
```

---

## Session Management

```
User Signup/Login
    ↓
Backend returns user object with id, name, email, role
    ↓
Frontend stores in localStorage:
    localStorage.setItem('user', JSON.stringify(userObject))
    ↓
On page reload:
    Check localStorage.getItem('user')
    If found, set state and skip login page
    If not found, show login
    ↓
On logout:
    localStorage.removeItem('user')
    Clear state
    Redirect to login
```

---

## Error Handling

```
Frontend Error Flow:
User Action
    ↓
API Call
    ↓
Try/Catch Block
    ├─ Success (200)
    │   └─ updateUI()
    │
    └─ Error
        ├─ 403 Forbidden → "You don't have permission"
        ├─ 404 Not Found → "Item not found"
        ├─ 400 Bad Request → Show validation error
        ├─ Network Error → "Connection failed"
        └─ Show alert to user

Backend Error Flow:
Endpoint receives request
    ↓
Validate input (pydantic)
    ├─ Invalid → 400 Bad Request + details
    │
Check Authorization
    ├─ Not permitted → 403 Forbidden + reason
    │
Check Resource exists
    ├─ Not found → 404 Not Found
    │
Execute operation
    ├─ Success → 200 OK + response
    ├─ Database error → 500 Internal Server Error
```

---

## Performance Considerations

### Optimizations in Place

1. **Frontend**
   - Conditional rendering (don't render hidden components)
   - State lift-up to prevent prop drilling
   - Efficient filtering (client-side for small datasets)

2. **Backend**
   - Database indexes on frequently queried fields (email, user_id)
   - Proper relationships to avoid N+1 queries
   - Calculated stats on-demand

3. **Network**
   - Minimal API calls
   - JSON payload compression
   - Caching with localStorage

### Future Optimizations

- Pagination for large datasets
- Lazy loading for images
- React.memo for heavy components
- Database query optimization
- API response caching
- Debounce for search/filter

---

## Security Layers

```
Layer 3: Browser
├─ HTTPS (in production)
├─ Secure localStorage
└─ Content Security Policy

    ↓

Layer 2: Frontend
├─ Role-based rendering
├─ Input validation
└─ Secure API calls (tokens in headers)

    ↓

Layer 1: Backend (MOST IMPORTANT)
├─ CORS validation
├─ User authentication
├─ Role-based permission checks
├─ Input validation (Pydantic)
└─ SQL injection prevention (ORM)

    ↓

Database
├─ Principle of least privilege
├─ No direct SQL (use ORM)
└─ Data integrity constraints
```

---

## Scalability Path

```
Current Architecture (Single Server)
┌──────────┐  ┌──────────┐  ┌──────────┐
│ Frontend │  │ Backend  │  │Database  │
│(Vite Dev)│──│(FastAPI) │──│(SQLite)  │
└──────────┘  └──────────┘  └──────────┘

↓ When you need to scale...

Production v1:
┌──────────┐         ┌──────────┐         ┌──────────┐
│Production│         │Production│         │PostgreSQL│
│Frontend  │ HTTPS   │Backend   │◄────────│Database  │
│(Nginx)   │◄───────►│(Gunicorn)│         │Production│
└──────────┘         └──────────┘         └──────────┘

↓ When you need more scale...

Production v2 (Load Balanced):
    ┌─────────────────────────┐
    │  Load Balancer          │
    │  (Nginx/HAProxy)        │
    └────────┬────────┬───────┘
             │        │
       ┌─────▼─┐  ┌──▼────┐
       │Backend│  │Backend │
       │ API 1 │  │ API 2  │
       └────┬──┘  └───┬────┘
            │         │
            └────┬────┘
                 │
             ┌───▼────────────┐
             │ PostgreSQL     │
             │ (Master/Slave) │
             └────────────────┘
```

---

## Summary

This architecture provides:

✅ **Clean Separation of Concerns**
- Frontend handles UI/UX
- Backend enforces business logic and security
- Database stores data

✅ **Scalability**
- Can add more backend instances
- Can upgrade database
- Can optimize frontend bundle

✅ **Security**
- Multi-layer validation
- Role-based access control
- Proper error handling

✅ **Maintainability**
- Clear component structure
- Organized API endpoints
- Well-defined data models

✅ **Performance**
- Efficient data flow
- Minimal re-renders
- Optimized queries

Ready for production with proper deployment! 🚀
