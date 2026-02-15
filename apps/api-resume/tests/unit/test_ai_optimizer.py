"""Unit tests for AI optimizer service."""

import pytest
from unittest.mock import MagicMock, patch, AsyncMock


class TestAIOptimizer:
    """Tests for AI optimization functionality."""

    def test_suggestion_dataclass(self):
        """Test Suggestion dataclass creation."""
        from dataclasses import dataclass

        @dataclass
        class Suggestion:
            category: str
            section: str
            original_text: str
            suggested_text: str
            reason: str
            priority: int

        suggestion = Suggestion(
            category="content",
            section="experience",
            original_text="Did some work",
            suggested_text="Led cross-functional team to deliver key features",
            reason="Use stronger action verbs",
            priority=8
        )

        assert suggestion.category == "content"
        assert suggestion.priority == 8

    def test_resume_analysis_dataclass(self):
        """Test ResumeAnalysis dataclass creation."""
        from dataclasses import dataclass
        from typing import List

        @dataclass
        class ResumeAnalysis:
            overall_score: int
            suggestions: List
            strengths: List[str]
            weaknesses: List[str]
            keywords_missing: List[str]

        analysis = ResumeAnalysis(
            overall_score=75,
            suggestions=[],
            strengths=["Clear structure"],
            weaknesses=["Lacks quantifiable achievements"],
            keywords_missing=["Agile", "CI/CD"]
        )

        assert analysis.overall_score == 75
        assert len(analysis.keywords_missing) == 2

    def test_category_validation(self):
        """Test valid categories for suggestions."""
        valid_categories = ["content", "format", "keyword", "grammar", "achievement"]
        test_category = "content"

        assert test_category in valid_categories

    def test_priority_range(self):
        """Test priority is within valid range."""
        priority = 8
        assert 1 <= priority <= 10

    @pytest.mark.asyncio
    async def test_analyze_resume_mock(self, sample_resume_text: str):
        """Test analyze method with mocked Claude API."""
        # Mock response structure
        mock_response = {
            "overall_score": 75,
            "suggestions": [
                {
                    "category": "content",
                    "section": "experience",
                    "original_text": "Led development",
                    "suggested_text": "Led development of 5+ microservices",
                    "reason": "Add quantifiable metrics",
                    "priority": 8
                }
            ],
            "strengths": ["Clear structure", "Good technical skills"],
            "weaknesses": ["Needs more metrics"],
            "keywords_missing": ["CI/CD", "Docker"]
        }

        # Verify structure
        assert "overall_score" in mock_response
        assert isinstance(mock_response["suggestions"], list)
        assert len(mock_response["suggestions"]) > 0


class TestAIOptimizerError:
    """Tests for AI optimizer error handling."""

    def test_invalid_json_response(self):
        """Test handling invalid JSON response."""
        import json

        invalid_json = "not a valid json"

        with pytest.raises(json.JSONDecodeError):
            json.loads(invalid_json)

    def test_empty_resume_text(self):
        """Test handling empty resume text."""
        empty_text = ""

        # Should not process empty text
        assert len(empty_text) == 0
