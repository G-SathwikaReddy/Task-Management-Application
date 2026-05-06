from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str  # "Admin" or "Member"


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str

    class Config:
        from_attributes = True


class LoginSchema(BaseModel):
    email: str
    password: str


class ProjectCreate(BaseModel):
    name: str
    description: str


class ProjectResponse(BaseModel):
    id: int
    name: str
    description: str
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    user_id: int
    project_id: int
    deadline: Optional[datetime] = None


class TaskUpdate(BaseModel):
    status: str  # "To Do", "In Progress", "Done"


class TaskResponse(BaseModel):
    id: int
    title: str
    description: str
    status: str
    deadline: Optional[datetime]
    user_id: int
    project_id: int
    created_at: datetime

    class Config:
        from_attributes = True