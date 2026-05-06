# 🔧 Quick Fix Guide - Login/Signup Failed

## The Issue
"Login failed" or "Signup failed" errors when trying to authenticate.

## Root Cause
1. **Backend server not running** (most likely)
2. Database connection issue
3. Frontend/Backend API mismatch

## ✅ Quick Fix (Do This First)

### Step 1: Start the Backend Server

**Open a NEW terminal window** and run:

```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate

pip install fastapi uvicorn sqlalchemy

uvicorn main:app --reload --port 8000
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

If you see this ✅, the backend is running!

---

### Step 2: Verify Backend is Working

In a third terminal, run our test script:

```bash
cd backend
python test_backend.py
```

This will test:
- ✅ Backend is running
- ✅ Database is connected
- ✅ Signup endpoint works
- ✅ Login endpoint works

---

### Step 3: Frontend Already Running?

If frontend is already open:
1. **Refresh the page** (F5 or Cmd+R)
2. Try signup/login again
3. Check browser console for errors (F12)

---

## 🆘 Still Not Working?

### Check These:

**1. Port Already in Use?**
```bash
# Windows - Find process on port 8000
netstat -ano | findstr :8000

# macOS/Linux
lsof -i :8000
```

Kill the process and restart, or use a different port:
```bash
uvicorn main:app --reload --port 8001
```

**2. Database Issues?**
Delete the database and restart:
```bash
cd backend
del taskmanager.db  # Windows
rm taskmanager.db   # macOS/Linux

# Then restart: uvicorn main:app --reload
```

**3. Missing Dependencies?**
```bash
pip install --upgrade fastapi uvicorn sqlalchemy
```

**4. Check Browser Console:**
- Press F12 to open Developer Tools
- Click **Console** tab
- Look for red errors
- Take a screenshot and share

---

## 📋 Expected Workflow

```
Terminal 1: Backend Running
├── cd backend
├── venv\Scripts\activate
├── pip install fastapi uvicorn sqlalchemy
└── uvicorn main:app --reload

Terminal 2: Frontend Running
├── cd frontend
├── npm install (if first time)
└── npm run dev

Browser: http://localhost:5173
├── Try Signup
├── Enter: name, email, password
├── Select: Admin or Member
└── Click Signup
    → Should work! ✅
```

---

## 🧪 Quick Test Data

Use these credentials once backend is running:

**Admin Account:**
```
Email: admin@example.com
Password: password123
Name: John Admin
Role: Admin
```

**Member Account:**
```
Email: member@example.com
Password: password123
Name: Jane Member
Role: Member
```

---

## 📞 Debugging Steps

If it STILL doesn't work, do this:

1. **Verify backend URL in frontend:**
   - Open: `frontend/src/api.js`
   - Should show: `baseURL: "http://localhost:8000"`

2. **Check the actual error:**
   - Open browser DevTools (F12)
   - Go to Network tab
   - Try to signup
   - Click on the failed request
   - Look at Response tab
   - Copy the error message

3. **Check backend terminal:**
   - Look for error messages (red text)
   - If you see import errors, reinstall dependencies:
     ```bash
     pip install --force-reinstall fastapi uvicorn sqlalchemy
     ```

4. **Test with curl:**
   ```bash
   curl -X POST http://localhost:8000/auth/signup ^
     -H "Content-Type: application/json" ^
     -d "{\"name\":\"Test\",\"email\":\"test@test.com\",\"password\":\"pass\",\"role\":\"Member\"}"
   ```

---

## ✨ What Was Fixed

I've updated:
- ✅ Backend response format (proper JSON serialization)
- ✅ Frontend error logging (now shows actual errors)
- ✅ Signup/Login consistency
- ✅ Added detailed error messages

Now errors will show EXACTLY what went wrong!

---

## 🚀 Next Steps

Once login/signup works:

1. **Create Admin Account** → Create a project
2. **Create Member Account** → See the restrictions
3. **Test RBAC** → Try features as different roles

---

**Still stuck?** Run `python test_backend.py` and share the output. That will tell us exactly what's wrong!
