"""Pytest configuration and fixtures."""

import asyncio
import os
from typing import AsyncGenerator, Generator

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

# Set test environment variables
os.environ["NODE_ENV"] = "test"
os.environ["LOG_LEVEL"] = "WARNING"
os.environ["DATABASE_URL"] = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/test")
os.environ["REDIS_URL"] = os.getenv("REDIS_URL", "redis://localhost:6379")
os.environ["JWT_SECRET"] = "test-secret-key-for-testing"


@pytest.fixture(scope="session")
def event_loop() -> Generator[asyncio.AbstractEventLoop, None, None]:
    """Create event loop for async tests."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture
async def app():
    """Create FastAPI app for testing."""
    from src.main import app as fastapi_app
    yield fastapi_app


@pytest_asyncio.fixture
async def client(app) -> AsyncGenerator[AsyncClient, None]:
    """Create async HTTP client for testing."""
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as ac:
        yield ac


@pytest.fixture
def sample_resume_text() -> str:
    """Sample resume text for testing."""
    return """
    John Doe
    Software Engineer

    EXPERIENCE
    Senior Developer at Tech Corp (2020 - Present)
    - Led development of microservices architecture
    - Improved system performance by 40%

    EDUCATION
    B.S. Computer Science, MIT (2016 - 2020)

    SKILLS
    Python, JavaScript, React, PostgreSQL, AWS
    """


@pytest.fixture
def sample_resume_data() -> dict:
    """Sample resume data for testing."""
    return {
        "personalInfo": {
            "name": "John Doe",
            "email": "john.doe@example.com",
            "phone": "+1-555-123-4567",
            "location": "San Francisco, CA",
        },
        "summary": "Experienced software engineer with 5+ years in web development.",
        "experience": [
            {
                "title": "Senior Developer",
                "company": "Tech Corp",
                "location": "San Francisco, CA",
                "dates": "2020 - Present",
                "bullets": [
                    "Led development of microservices architecture",
                    "Improved system performance by 40%",
                ],
            }
        ],
        "education": [
            {
                "degree": "B.S. Computer Science",
                "school": "MIT",
                "dates": "2016 - 2020",
            }
        ],
        "skills": ["Python", "JavaScript", "React", "PostgreSQL", "AWS"],
    }


@pytest.fixture
def mock_user_id() -> str:
    """Mock user ID for testing."""
    return "test-user-id-12345"


@pytest.fixture
def auth_headers(mock_user_id: str) -> dict:
    """Create authorization headers for testing."""
    import jwt
    token = jwt.encode(
        {"userId": mock_user_id},
        os.environ["JWT_SECRET"],
        algorithm="HS256"
    )
    return {"Authorization": f"Bearer {token}"}
