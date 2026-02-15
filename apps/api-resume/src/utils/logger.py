"""Structured logging configuration using structlog."""

import logging
import sys
from typing import Any, Dict, Optional
from contextvars import ContextVar

import structlog
from structlog.types import Processor

# Context variables for request tracing
trace_id_var: ContextVar[Optional[str]] = ContextVar("trace_id", default=None)
user_id_var: ContextVar[Optional[str]] = ContextVar("user_id", default=None)


def get_trace_id() -> Optional[str]:
    """Get current trace ID from context."""
    return trace_id_var.get()


def set_trace_id(trace_id: str) -> None:
    """Set trace ID in context."""
    trace_id_var.set(trace_id)


def get_user_id() -> Optional[str]:
    """Get current user ID from context."""
    return user_id_var.get()


def set_user_id(user_id: str) -> None:
    """Set user ID in context."""
    user_id_var.set(user_id)


def clear_context() -> None:
    """Clear all context variables."""
    trace_id_var.set(None)
    user_id_var.set(None)


def add_context_vars(
    logger: logging.Logger,
    method_name: str,
    event_dict: Dict[str, Any]
) -> Dict[str, Any]:
    """Add context variables to log entries."""
    trace_id = get_trace_id()
    user_id = get_user_id()

    if trace_id:
        event_dict["traceId"] = trace_id
    if user_id:
        event_dict["userId"] = user_id

    return event_dict


def setup_logging(service_name: str, log_level: str = "INFO") -> structlog.stdlib.BoundLogger:
    """
    Setup structured logging with structlog.

    Args:
        service_name: Name of the service (e.g., 'api-resume')
        log_level: Log level (DEBUG, INFO, WARNING, ERROR)

    Returns:
        Configured structlog logger
    """
    # Configure standard logging
    logging.basicConfig(
        format="%(message)s",
        stream=sys.stdout,
        level=getattr(logging, log_level.upper()),
    )

    # Define processors
    processors: list[Processor] = [
        structlog.contextvars.merge_contextvars,
        add_context_vars,
        structlog.stdlib.add_log_level,
        structlog.stdlib.add_logger_name,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
    ]

    # Use JSON in production, pretty print in development
    import os
    if os.getenv("NODE_ENV") == "production":
        processors.append(structlog.processors.JSONRenderer())
    else:
        processors.append(structlog.dev.ConsoleRenderer(colors=True))

    # Configure structlog
    structlog.configure(
        processors=processors,
        wrapper_class=structlog.stdlib.BoundLogger,
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        cache_logger_on_first_use=True,
    )

    return structlog.get_logger(service_name)


def get_logger(name: str) -> structlog.stdlib.BoundLogger:
    """Get a logger instance."""
    return structlog.get_logger(name)


class LogContext:
    """Context manager for logging with trace context."""

    def __init__(
        self,
        trace_id: Optional[str] = None,
        user_id: Optional[str] = None,
        logger: Optional[structlog.stdlib.BoundLogger] = None
    ):
        self.trace_id = trace_id
        self.user_id = user_id
        self.logger = logger or get_logger("context")
        self._old_trace_id = None
        self._old_user_id = None

    def __enter__(self):
        if self.trace_id:
            self._old_trace_id = get_trace_id()
            set_trace_id(self.trace_id)
        if self.user_id:
            self._old_user_id = get_user_id()
            set_user_id(self.user_id)
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self._old_trace_id is not None:
            set_trace_id(self._old_trace_id)
        elif self.trace_id:
            set_trace_id(None)

        if self._old_user_id is not None:
            set_user_id(self._old_user_id)
        elif self.user_id:
            set_user_id(None)
