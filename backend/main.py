from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, Base, get_db
import models, schemas, crud

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        # Local development
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        # Railway public domain
        "https://task-management-application.railway.app",
        # Railway internal private network (service-to-service)
        "http://task-management-application.railway.internal",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auto create DB + tables
Base.metadata.create_all(bind=engine)


# ============ AUTHENTICATION ============
@app.post("/auth/signup", response_model=schemas.UserResponse)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """Create a new user account"""
    existing_user = crud.get_user(db, user.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db, user)


@app.post("/auth/login")
def login(data: schemas.LoginSchema, db: Session = Depends(get_db)):
    """Login with email and password"""
    user = crud.get_user(db, data.email)
    if user and user.password == data.password:
        return {
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role
            },
            "token": f"token_{user.id}"
        }
    raise HTTPException(status_code=401, detail="Invalid credentials")


# ============ PROJECT OPERATIONS ============
@app.post("/projects")
def create_project(
    project: schemas.ProjectCreate,
    user_id: int = Query(...),
    db: Session = Depends(get_db)
):
    """Create a new project (Admin only)"""
    user = crud.get_user_by_id(db, user_id)
    if not user or user.role != "Admin":
        raise HTTPException(status_code=403, detail="Only Admins can create projects")
    
    return crud.create_project(db, project, user_id)


@app.get("/projects")
def get_projects(db: Session = Depends(get_db)):
    """Get all projects"""
    return crud.get_projects(db)


@app.get("/projects/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get project details"""
    project = crud.get_project_by_id(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@app.post("/projects/{project_id}/members")
def add_project_member(
    project_id: int,
    user_id: int,
    new_member_id: int,
    db: Session = Depends(get_db)
):
    """Add a member to a project (Admin only)"""
    project = crud.get_project_by_id(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check if requester is the project creator (Admin)
    if project.created_by != user_id:
        raise HTTPException(status_code=403, detail="Only project creator can add members")
    
    return crud.add_member_to_project(db, project_id, new_member_id)


@app.get("/projects/{project_id}/members")
def get_project_members(project_id: int, db: Session = Depends(get_db)):
    """Get all members of a project"""
    return crud.get_project_members(db, project_id)


# ============ TASK OPERATIONS ============
@app.post("/tasks")
def create_task(
    task: schemas.TaskCreate,
    user_id: int,
    db: Session = Depends(get_db)
):
    """Create a new task (Admin only or assigned to self)"""
    user = crud.get_user_by_id(db, user_id)
    if not user or user.role != "Admin":
        raise HTTPException(status_code=403, detail="Only Admins can create tasks")
    
    project = crud.get_project_by_id(db, task.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return crud.create_task(db, task, task.project_id)


@app.get("/tasks")
def get_all_tasks(db: Session = Depends(get_db)):
    """Get all tasks"""
    return crud.get_tasks(db)


@app.get("/tasks/user/{user_id}")
def get_user_tasks(user_id: int, db: Session = Depends(get_db)):
    """Get tasks assigned to a user"""
    return crud.get_user_tasks(db, user_id)


@app.get("/tasks/project/{project_id}")
def get_project_tasks(project_id: int, db: Session = Depends(get_db)):
    """Get all tasks in a project"""
    return crud.get_project_tasks(db, project_id)


@app.put("/tasks/{task_id}")
def update_task_status(
    task_id: int,
    status_update: schemas.TaskUpdate,
    user_id: int,
    db: Session = Depends(get_db)
):
    """Update task status (allowed for assigned user or Admin)"""
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    user = crud.get_user_by_id(db, user_id)
    
    # Check if user is the assigned user or an admin
    if task.user_id != user_id and user.role != "Admin":
        raise HTTPException(status_code=403, detail="You can only update your own tasks")
    
    return crud.update_task_status(db, task_id, status_update.status)


@app.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    user_id: int,
    db: Session = Depends(get_db)
):
    """Delete a task (Admin only)"""
    user = crud.get_user_by_id(db, user_id)
    if not user or user.role != "Admin":
        raise HTTPException(status_code=403, detail="Only Admins can delete tasks")
    
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    crud.delete_task(db, task_id)
    return {"message": "Task deleted successfully"}


# ============ DASHBOARD ============
@app.get("/dashboard/stats/{user_id}")
def get_dashboard_stats(user_id: int, db: Session = Depends(get_db)):
    """Get dashboard statistics for a user"""
    stats = crud.get_dashboard_stats(db, user_id)
    if stats is None:
        raise HTTPException(status_code=404, detail="User not found")
    return stats
