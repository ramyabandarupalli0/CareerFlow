import time
import logging
from collections.abc import Generator
from typing import Any, Dict

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
logger = logging.getLogger(__name__)
connect_args ={}
if settings.app_env.lower() == "production":
    connect_args = {
        "ssl" :{
            "ca":"/etc/ssl/certs/ca-certificates.crt",
            "check_hostname":True,
            "verify_mode":True,
        }
    }
engine = create_engine(
    settings.sqlalchemy_database_url,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_recycle=3600,
    pool_size=5,
    max_overflow=10,
    echo=settings.debug,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    class_=Session,
)

def get_db() -> Generator[Session, None, None]:
    """Yield a database session per request and close it afterward."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def check_database_connection() -> Dict[str, Any]:
    """Verify live MySQL connectivity using a lightweight SELECT 1 query."""
    start = time.perf_counter()
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
            version_row = connection.execute(text("SELECT VERSION()")).scalar()
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        return {
            "connected": True,
            "database": settings.db_name,
            "host": settings.db_host,
            "port": settings.db_port,
            "server_version": str(version_row) if version_row else None,
            "latency_ms": elapsed_ms,
        }
    except SQLAlchemyError as exc:
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.exception("Database health check failed")
        return {
            "connected": False,
            "database": settings.db_name,
            "host": settings.db_host,
            "port": settings.db_port,
            "latency_ms": elapsed_ms,
            "error": "Database connection failed",
        }
