from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder

from app.core.config import settings
from app.database.base import Base
from app.database.connection import engine
from app.routers import (
    auth,
    health,
    companies,
    applications,
    interview,
    task,
    activity,
    dashboard,
    analytics,
)

import app.models

IS_DEVELOPMENT = settings.app_env.lower() == "development"

@asynccontextmanager
async def lifespan(application: FastAPI):
    """Manage application startup and shutdown."""
    if IS_DEVELOPMENT:
        Base.metadata.create_all(bind=engine)

    yield

def create_application() -> FastAPI:
    """Configure and return the FastAPI application instance."""

    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "CareerFlow REST API — Job Application Tracking, Pipeline, "
            "Interview, Task, and Analytics Platform."
        ),
        docs_url="/docs" if IS_DEVELOPMENT else None,
        redoc_url="/redoc" if IS_DEVELOPMENT else None,
        openapi_url="/openapi.json" if IS_DEVELOPMENT else None,
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        """Return consistent structured validation error responses."""

        error_response = {
            "error": "ValidationError",
            "message": "Request validation failed.",
        }

        if IS_DEVELOPMENT:
            error_response["details"] = jsonable_encoder(exc.errors())

        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content=error_response,
        )

    application.include_router(health.router)
    application.include_router(auth.router)
    application.include_router(companies.router)
    application.include_router(applications.router)
    application.include_router(interview.router)
    application.include_router(task.router)
    application.include_router(activity.router)
    application.include_router(dashboard.router)
    application.include_router(analytics.router)

    return application

app = create_application()
