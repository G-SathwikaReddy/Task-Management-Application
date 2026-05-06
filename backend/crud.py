from models import User, Task, Project
from sqlalchemy import and_
from datetime import datetime

# ============ USER OPERATIONS ============
def create_user(db, user):
    obj = User(**user.dict())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def get_user(db, email):
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db, user_id):
    return db.query(User).filter(User.id == user_id).first()


# ============ PROJECT OPERATIONS ============
def create_project(db, project, created_by):
    obj = Project(
        name=project.name,
        description=project.description,
        created_by=created_by
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def get_projects(db):
    return db.query(Project).all()


def get_project_by_id(db, project_id):
    return db.query(Project).filter(Project.id == project_id).first()


def add_member_to_project(db, project_id, user_id):
    """Add a member to a project"""
    project = get_project_by_id(db, project_id)
    user = get_user_by_id(db, user_id)
    
    if project and user and user not in project.members:
        project.members.append(user)
        db.commit()
        db.refresh(project)
    return project


def get_project_members(db, project_id):
    """Get all members of a project"""
    project = get_project_by_id(db, project_id)
    return project.members if project else []


# ============ TASK OPERATIONS ============
def create_task(db, task, project_id):
    obj = Task(
        title=task.title,
        description=task.description,
        status="To Do",
        deadline=task.deadline,
        user_id=task.user_id,
        project_id=project_id
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def get_tasks(db):
    return db.query(Task).all()


def get_user_tasks(db, user_id):
    """Get all tasks assigned to a user"""
    return db.query(Task).filter(Task.user_id == user_id).all()


def get_project_tasks(db, project_id):
    """Get all tasks in a project"""
    return db.query(Task).filter(Task.project_id == project_id).all()


def update_task_status(db, task_id, status):
    """Update task status"""
    task = db.query(Task).filter(Task.id == task_id).first()
    if task:
        task.status = status
        db.commit()
        db.refresh(task)
    return task


def delete_task(db, task_id):
    """Delete a task"""
    task = db.query(Task).filter(Task.id == task_id).first()
    if task:
        db.delete(task)
        db.commit()
    return True


# ============ DASHBOARD STATS ============
def get_dashboard_stats(db, user_id):
    """Get dashboard statistics for a user"""
    user = get_user_by_id(db, user_id)
    
    if not user:
        return None
    
    if user.role == "Admin":
        # Admin sees all tasks in their projects
        all_projects = db.query(Project).filter(Project.created_by == user_id).all()
        project_ids = [p.id for p in all_projects]
        tasks = db.query(Task).filter(Task.project_id.in_(project_ids)).all() if project_ids else []
    else:
        # Member sees only their assigned tasks
        tasks = get_user_tasks(db, user_id)
    
    total = len(tasks)
    completed = len([t for t in tasks if t.status == "Done"])
    pending = len([t for t in tasks if t.status in ["To Do", "In Progress"]])
    
    # Overdue tasks
    now = datetime.utcnow()
    overdue = len([t for t in tasks if t.deadline and t.deadline < now and t.status != "Done"])
    
    return {
        "total": total,
        "completed": completed,
        "pending": pending,
        "overdue": overdue
    }