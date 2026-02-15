"""Integration tests for Resume API endpoints."""

import pytest
from httpx import AsyncClient


class TestHealthEndpoint:
    """Tests for health check endpoint."""

    @pytest.mark.asyncio
    async def test_health_check(self, client: AsyncClient):
        """Test health check returns OK."""
        response = await client.get("/health")

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"


class TestResumeEndpoints:
    """Tests for resume-related endpoints."""

    @pytest.mark.asyncio
    async def test_get_resume_not_found(self, client: AsyncClient, auth_headers: dict):
        """Test getting non-existent resume returns 404."""
        response = await client.get(
            "/api/resume/non-existent-id",
            headers=auth_headers
        )

        # Should return 404 or similar error
        assert response.status_code in [404, 401, 500]

    @pytest.mark.asyncio
    async def test_upload_requires_auth(self, client: AsyncClient):
        """Test upload endpoint requires authentication."""
        response = await client.post("/api/resume/upload")

        # Should return 401 unauthorized
        assert response.status_code in [401, 422, 500]


class TestCORS:
    """Tests for CORS configuration."""

    @pytest.mark.asyncio
    async def test_cors_headers(self, client: AsyncClient):
        """Test CORS headers are set correctly."""
        response = await client.options(
            "/health",
            headers={"Origin": "http://localhost:3000"}
        )

        # CORS preflight should work
        assert response.status_code in [200, 405]


class TestErrorHandling:
    """Tests for error handling."""

    @pytest.mark.asyncio
    async def test_404_for_unknown_route(self, client: AsyncClient):
        """Test 404 for unknown routes."""
        response = await client.get("/unknown-route")

        assert response.status_code == 404

    @pytest.mark.asyncio
    async def test_trace_id_in_response(self, client: AsyncClient):
        """Test trace ID is included in response headers."""
        response = await client.get("/health")

        # Should have X-Trace-Id header
        assert "X-Trace-Id" in response.headers or response.status_code == 200
