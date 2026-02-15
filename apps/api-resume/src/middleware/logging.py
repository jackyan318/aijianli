"""Request logging middleware for FastAPI."""

import time
import uuid
from typing import Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp

from ..utils.logger import (
    get_logger,
    set_trace_id,
    set_user_id,
    clear_context,
    get_trace_id,
)

logger = get_logger("api-resume")


class LoggingMiddleware(BaseHTTPMiddleware):
    """Middleware for logging HTTP requests and responses."""

    def __init__(self, app: ASGIApp, service_name: str = "api-resume"):
        super().__init__(app)
        self.service_name = service_name

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Generate or extract trace ID
        trace_id = request.headers.get("X-Trace-Id") or str(uuid.uuid4())

        # Extract user ID from header (set by auth middleware)
        user_id = request.headers.get("X-User-Id")

        # Set context
        set_trace_id(trace_id)
        if user_id:
            set_user_id(user_id)

        start_time = time.time()

        # Log request
        logger.info(
            "request_started",
            method=request.method,
            path=request.url.path,
            query=str(request.query_params) if request.query_params else None,
            client_ip=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent"),
        )

        try:
            # Process request
            response = await call_next(request)

            # Calculate duration
            duration_ms = (time.time() - start_time) * 1000

            # Add trace ID to response headers
            response.headers["X-Trace-Id"] = trace_id

            # Log response
            log_level = "warning" if response.status_code >= 400 else "info"
            getattr(logger, log_level)(
                "request_completed",
                status_code=response.status_code,
                duration_ms=round(duration_ms, 2),
            )

            return response

        except Exception as exc:
            # Calculate duration
            duration_ms = (time.time() - start_time) * 1000

            # Log error
            logger.error(
                "request_failed",
                error_type=type(exc).__name__,
                error_message=str(exc),
                duration_ms=round(duration_ms, 2),
            )

            # Re-raise to let exception handlers handle it
            raise

        finally:
            # Clear context
            clear_context()


class ExceptionLoggingMiddleware(BaseHTTPMiddleware):
    """Middleware for logging unhandled exceptions."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        try:
            return await call_next(request)
        except Exception as exc:
            trace_id = get_trace_id()

            logger.exception(
                "unhandled_exception",
                error_type=type(exc).__name__,
                error_message=str(exc),
                path=request.url.path,
                method=request.method,
                trace_id=trace_id,
            )

            raise
