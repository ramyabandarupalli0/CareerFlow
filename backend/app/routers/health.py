from datetime import datetime, timezone
from typing import Any, Dict

from fastapi import APIRouter, status
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.database.connection import check_database_connection

router = APIRouter(tags=["System & Health"])

@router.get("/", summary="API Root")
def read_root() -> Dict[str, Any]:
    """Return CareerFlow API metadata and key endpoint links."""
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "environment": settings.app_env,
        "status": "operational",
        "documentation": {
            "swagger_ui": "/docs",
            "redoc": "/redoc",
            "openapi": "/openapi.json",
        },
        "health_endpoints": {
            "application": "/api/health",
            "database": "/api/health/db",
        },
    }


@router.get("/api/health", summary="Application Health Check")
def health_check() -> Dict[str, Any]:
    """Verify that the FastAPI service is running."""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.app_env,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/api/health/db", summary="MySQL Database Health Check")
def database_health_check() -> JSONResponse:
    """Verify MySQL connectivity by executing a live test query."""
    result = check_database_connection()
    if result["connected"]:
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "status": "healthy",
                "database": result["database"],
                "host": result["host"],
                "port": result["port"],
                "server_version": result["server_version"],
                "latency_ms": result["latency_ms"],
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )

    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "status": "unhealthy",
            "database": result["database"],
            "host": result["host"],
            "port": result["port"],
            "latency_ms": result["latency_ms"],
            "error": result.get("error", "DatabaseConnectionError"),
            "message": "Unable to establish a connection to the MySQL database.",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )
