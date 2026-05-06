# ⚡ Quick Start Guide

Get your Task Management Application running in 5 minutes!

## 🎯 Step 1: Start the Backend (Terminal 1)

```bash
cd backend
python -m venv venv

# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install fastapi uvicorn sqlalchemy
uvicorn main:app --reload --port 8000
```

✅ Backend running at `http://localhost:8000`

## 🎯 Step 2: Start the Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at `http://localhost:5173`

## 🎯 Step 3: Test the Application

### 1️⃣ Create an Admin Account
- Go to signup page
- Fill in details:
  - Name: `John Admin`
  - Email: `admin@example.com`
  - Password: `password123`
  - Role: **Admin** ✓
- Click "Sign Up"

### 2️⃣ Create a Member Account (Use Incognito Window)
- Sign out first
- Create new account:
  - Name: `Jane Member`
  - Email: `member@example.com`
  - Password: `password123`
  - Role: **Member** ✓
- Click "Sign Up"

## ✨ Key Features to Test

### As Admin:
1. 📊 **Dashboard** - View admin overview
2. 📁 **Create Project** - Click "+ New Project"
   - Name: "Website Development"
   - Description: "Build company website"
3. ✓ **Create Task** - Click "+ New Task"
   - Title: "Design homepage"
   - Project: "Website Development"
   - Assign To: `2` (Member's ID)
   - Deadline: Tomorrow

### As Member:
1. 📊 **Dashboard** - View personal tasks only
2. 📋 **Tasks** - See assigned tasks
3. ✓ **Update Status** - Change task from "To Do" to "In Progress"
4. ✅ Complete task by moving to "Done"

## 🎨 UI Highlights

- **Smooth Animations** - Buttons, cards, transitions
- **Responsive Design** - Works on mobile, tablet, desktop
- **Beautiful Gradients** - Purple to pink color scheme
- **Clear Feedback** - Success/error messages
- **Role Badges** - See user roles at a glance
- **Color-coded Status** - 🔴 To Do, 🟠 In Progress, 🟢 Done

## 🔒 RBAC in Action

| Action | Admin | Member |
|--------|-------|--------|
| Create Project | ✅ | ❌ |
| Add Members | ✅ | ❌ |
| Create Task | ✅ | ❌ |
| Update Task Status | ✅ | ✅ Only own |
| Delete Task | ✅ | ❌ |
| View Dashboard | ✅ | ✅ |

## 🚨 Common Issues

### "Connection refused" error?
- ☑️ Backend running? Check Terminal 1
- ☑️ Frontend running? Check Terminal 2
- ☑️ Correct ports? 8000 (backend), 5173 (frontend)

### Can't login?
- ☑️ Did you create an account first?
- ☑️ Check email/password spelling
- ☑️ Check browser console for errors

### Task not created?
- ☑️ Are you an Admin?
- ☑️ Did you fill all required fields?
- ☑️ Check user ID is valid

## 📝 Database Reset

To reset everything (delete all data):

```bash
# Mac/Linux
rm backend/app.db

# Windows
del backend\app.db
```

Then restart the backend.

## 🎓 Learning Path

1. **Understand Users & Roles**
   - Create Admin and Member accounts
   - Notice different UI elements

2. **Learn Projects**
   - Admin: Create a project
   - Admin: Add members
   - Member: View projects

3. **Master Tasks**
   - Admin: Create and assign tasks
   - Member: Update task status
   - Admin: Delete tasks

4. **Use Dashboard**
   - View statistics
   - Check progress
   - Understand role permissions

## 📚 API Testing

### Test with curl (optional)

**Login:**
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

**Get Dashboard Stats:**
```bash
curl http://localhost:8000/dashboard/stats/1
```

## 🎉 You're Ready!

Start exploring the application. Enjoy! 🚀

---

**Need help?** Check the main README.md for detailed documentation.
