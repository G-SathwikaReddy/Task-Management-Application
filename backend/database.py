from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = "sqlite:///./taskmanager.db"
#creates connection between FASTAPI and DB
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)
#creates db connections
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()