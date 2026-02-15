import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .routes import resume, health, templates, versions
from .services.queue import redis_client
from .utils.logger import setup_logging, get_logger, get_trace_id
from .middleware.logging import LoggingMiddleware

# Setup logging
logger = setup_logging("api-resume", os.getenv("LOG_LEVEL", "INFO"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Resume Service...", version="1.0.0")
    yield
    # Shutdown
    logger.info("Shutting down Resume Service...")
    await redis_client.close()
    logger.info("Redis connection closed")


app = FastAPI(
    title="Resume AI Service",
    description="AI-powered resume optimization service",
    version="1.0.0",
    lifespan=lifespan,
)

# Add logging middleware
app.add_middleware(LoggingMiddleware)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Custom exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler with structured logging."""
    trace_id = get_trace_id()

    logger.error(
        "unhandled_exception",
        error_type=type(exc).__name__,
        error_message=str(exc),
        path=request.url.path,
        method=request.method,
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An internal error occurred",
                "traceId": trace_id,
            },
        },
    )


# Include routers
app.include_router(health.router, tags=["Health"])
app.include_router(resume.router, prefix="/api", tags=["Resume"])
app.include_router(templates.router, prefix="/api", tags=["Templates"])
app.include_router(versions.router, prefix="/api", tags=["Versions"])


# Startup event for additional logging
@app.on_event("startup")
async def startup_event():
    logger.info(
        "Application started",
        cors_origins=settings.CORS_ORIGINS,
        debug=settings.DEBUG,
    )
