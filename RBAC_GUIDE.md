# 🔐 Role-Based Access Control (RBAC) Documentation

## What is RBAC?

Role-Based Access Control is a security model where:
- Users are assigned **roles** (Admin, Member, etc.)
- Each role has specific **permissions**
- The system only allows actions that match a user's role

## Our Implementation

### 👥 Two Roles

#### 1. **ADMIN** 🔑
The highest permission level. Controls everything.

**Permissions:**
- ✅ Create projects
- ✅ Delete projects  
- ✅ Add/manage team members
- ✅ Create tasks
- ✅ Assign tasks to members
- ✅ Update any task status
- ✅ Delete tasks
- ✅ View all projects
- ✅ View all tasks
- ✅ View team statistics

**UI Indicators:**
- "Create Project" button visible
- "New Task" button visible
- "Delete" buttons on tasks
- "Add Members" option on projects

---

#### 2. **MEMBER** 👤
Limited permissions. Focus on assigned work.

**Permissions:**
- ✅ View assigned tasks only
- ✅ Update own task status (To Do → In Progress → Done)
- ✅ View project information
- ✅ View personal dashboard

**Restrictions:**
- ❌ Cannot create projects
- ❌ Cannot create tasks
- ❌ Cannot assign tasks
- ❌ Cannot delete tasks
- ❌ Cannot view all team data

**UI Indicators:**
- No "Create Project" button
- No "New Task" button
- No "Delete" buttons
- "Update Status" dropdown only for own tasks

---

## Backend RBAC Implementation

### How Permissions are Enforced

Every protected endpoint checks:

```python
# 1. Request comes in with user_id
POST /tasks
{
  "title": "Design homepage",
  "user_id": 1,
  "project_id": 1
}

# 2. Backend checks user role
user = get_user_by_id(user_id)
if user.role != "Admin":
    raise 403: "Only Admins can create tasks"

# 3. If authorized, proceed
return create_task(...)
```

### Protected Endpoints

| Endpoint | Method | Required Role | What it does |
|----------|--------|---|---|
| `/auth/signup` | POST | None | Sign up |
| `/auth/login` | POST | None | Login |
| `/projects` | POST | **Admin** | Create project |
| `/projects` | GET | Any | View projects |
| `/projects/{id}/members` | POST | **Admin** | Add member |
| `/tasks` | POST | **Admin** | Create task |
| `/tasks` | GET | Any | View all tasks |
| `/tasks/user/{id}` | GET | Any | View user's tasks |
| `/tasks/{id}` | PUT | Admin OR Task Owner | Update status |
| `/tasks/{id}` | DELETE | **Admin** | Delete task |

### Example: Task Status Update Protection

```python
@app.put("/tasks/{task_id}")
def update_task_status(task_id, user_id, status_update):
    task = get_task(task_id)
    user = get_user(user_id)
    
    # Check if allowed
    if task.user_id != user_id and user.role != "Admin":
        raise HTTPException(403, "Not allowed")
    
    # Update task
    task.status = status_update.status
    return task
```

**This means:**
- Admin can update any task
- Member can only update their own task

---

## Frontend RBAC Implementation

### Conditional Rendering

Show/hide UI elements based on role:

```jsx
// Only show to admins
{user.role === "Admin" && (
  <button onClick={createProject}>Create Project</button>
)}

// Show different content
{user.role === "Admin" ? (
  <AdminDashboard />
) : (
  <MemberDashboard />
)}

// Disable for non-admins
<button disabled={user.role !== "Admin"}>Delete Task</button>
```

### Example: Projects Page

**For Admin:**
```
📁 Projects
[+ New Project] ← Visible to admin

Project Card:
  - Project name
  - Description
  - [Add Members] ← Admin only
  - [Delete] ← Admin only
```

**For Member:**
```
📁 Projects
(No create button)

Project Card:
  - Project name
  - Description
  (No admin options)
```

---

## User Journey Examples

### Admin Workflow

```
1. Admin logs in
   → Dashboard shows edit options
   
2. Admin creates "Website Dev" project
   → Project created in database
   
3. Admin adds members
   → Sends to /projects/{id}/members
   → Backend checks: Is creator? Yes → Allow
   
4. Admin creates tasks
   → Assigns to member ID
   → Backend checks: Is admin? Yes → Allow
   
5. Admin deletes task
   → Backend checks: Is admin? Yes → Allow
   → Task deleted
```

### Member Workflow

```
1. Member logs in
   → Dashboard shows their tasks only
   
2. Member sees assigned task
   → "Update Task Status" dropdown shows
   
3. Member changes status to "In Progress"
   → Sends to /tasks/{id}
   → Backend checks: Is task owner? Yes → Allow
   → Status updated
   
4. Member tries to create task
   → No "Create Task" button in UI
   → If bypasses UI: /tasks endpoint returns 403 Forbidden
   → Error message: "Only admins can create tasks"
```

---

## Security Layers

### Layer 1: Frontend (User Experience)
- Hide unauthorized buttons
- Redirect unauthorized users
- Show role-specific pages

**Why it matters:** Better UX, prevents accidental clicks

### Layer 2: Backend (Actual Security)
- Check user role on every protected endpoint
- Return 403 Forbidden if unauthorized
- Validate all input

**Why it matters:** Prevents direct API bypasses

### Example Attack Prevention

**Without Backend Check:**
```javascript
// Hacker's code
API.post("/tasks/1", { status: "deleted" }) // Works!
```

**With Backend Check:**
```javascript
// Hacker's code
API.post("/tasks/1", { status: "deleted" }) // 403 Forbidden!
```

---

## Permission Matrix

### Task Management

| Action | Admin | Member | Effect |
|--------|-------|--------|--------|
| Create | ✅ | ❌ | Admin assigns work |
| Read Own | ✅ | ✅ | Both see their tasks |
| Read All | ✅ | ❌ | Admin sees team work |
| Update Status | ✅ | ⚠️ * | Progress tracking |
| Delete | ✅ | ❌ | Admin cleanup |

*Member can only update their own tasks

### Project Management

| Action | Admin | Member | Effect |
|--------|-------|--------|--------|
| Create | ✅ | ❌ | Admin starts projects |
| Read | ✅ | ⚠️ * | Visibility control |
| Add Members | ✅ | ❌ | Admin manages team |
| Delete | ✅ | ❌ | Admin cleanup |

*Member sees projects they're assigned to

---

## Testing RBAC

### Test Case 1: Admin Creates Task
```
1. Login as admin
2. Go to Tasks page
3. Click "New Task"
4. Fill form and submit
5. ✅ Task appears in list
```

### Test Case 2: Member Cannot Create Task
```
1. Login as member
2. Go to Tasks page
3. "New Task" button is hidden
4. Can't access create endpoint
5. ✅ Only see assigned tasks
```

### Test Case 3: Member Updates Own Task
```
1. Login as member
2. Find assigned task
3. Change status ("To Do" → "In Progress")
4. ✅ Status updates successfully
5. Dashboard shows as "In Progress"
```

### Test Case 4: Member Cannot Delete Task
```
1. Login as member
2. View task details
3. No "Delete" button visible
4. Try to call API directly
5. ⚠️ 403 Forbidden response
6. ✅ Task stays intact
```

---

## Dashboard Statistics

### Admin Dashboard
```
Total Tasks: 10         ← All assigned tasks
Completed: 6            ← All completed tasks
Pending: 3              ← In progress + to do
Overdue: 1              ← Past deadline
```

### Member Dashboard
```
Total Tasks: 3          ← Only their tasks
Completed: 1            ← Their completed
Pending: 2              ← Their pending
Overdue: 0              ← Their overdue
```

The backend calculates this based on role:
```python
if user.role == "Admin":
    # Count all tasks in their projects
else:
    # Count only assigned to this user
```

---

## Best Practices Applied

✅ **Separation of Concerns**
- Frontend handles UI/UX
- Backend enforces security

✅ **Defense in Depth**
- Multiple security layers
- Never trust frontend alone

✅ **Clear Role Definition**
- Each role has specific permissions
- Easy to understand and modify

✅ **Consistent Checks**
- Every endpoint validates permissions
- No exceptions

✅ **User Feedback**
- Clear messages on permission denial
- Helpful error descriptions

---

## Real-World Scenario

### Scenario: Team Working on Website

**Setup:**
- 1 Admin (Project Manager)
- 3 Members (Developers)

**Workflow:**
```
1. Admin creates "Website Dev" project
2. Admin adds 3 members to project
3. Admin creates 5 tasks:
   - Design homepage → Assigned to Dev 1
   - Build API → Assigned to Dev 2
   - Database setup → Assigned to Dev 3
   - QA testing → Assigned to Dev 1
   
4. Developers work:
   - Dev 1: Updates "Design" → In Progress
   - Dev 2: Updates "API" → In Progress
   - Dev 3: Updates "Database" → Done
   
5. Admin monitors:
   - Dashboard shows real-time progress
   - Sees who's working on what
   - Can reassign if needed
   
6. When done:
   - Admin deletes completed tasks
   - Archives project
```

**Without RBAC:**
- Devs could delete each other's tasks
- Anyone could create unauthorized tasks
- No control over project scope

**With RBAC:**
- Devs can only update their tasks
- Only admin can create tasks
- Only admin can delete tasks
- Clear responsibility

---

## Migration to Real Security

For production, consider:

1. **HashPasswords** - Use bcrypt instead of plaintext
2. **JWT Tokens** - Replace localStorage tokens
3. **Permission Levels** - Add more granular roles
4. **Audit Logs** - Track who did what
5. **API Rate Limiting** - Prevent brute force
6. **HTTPS Only** - Encrypt all communication

---

## Summary

Our RBAC system provides:
- ✅ Clear role definitions
- ✅ Enforced permissions
- ✅ User-friendly interface
- ✅ Secure backend
- ✅ Easy to test

**Result:** A secure, organized task management system! 🎉

---

**Remember:** Never trust the frontend alone. Always validate permissions on the backend!
