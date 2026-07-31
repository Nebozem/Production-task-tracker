import os
from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker


def build_database_url() -> str:
    configured_directory = os.getenv("TASK_TRACKER_DATA_DIR")
    data_directory = Path(configured_directory) if configured_directory else Path(__file__).resolve().parent.parent.parent / "data"
    data_directory.mkdir(parents=True, exist_ok=True)
    database_path = (data_directory / "task_tracker.db").resolve()
    return f"sqlite:///{database_path.as_posix()}"


DATABASE_URL = os.getenv("DATABASE_URL", build_database_url())

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
