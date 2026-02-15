import json
from typing import List, Dict, Any, Optional
from dataclasses import dataclass

import anthropic

@dataclass
class Suggestion:
    category: str
    section: str
    original_text: str
    suggested_text: str
    reason: str
    priority: int  # 1-10, higher is more important

@dataclass
class ResumeAnalysis:
    overall_score: int
    suggestions: List[Suggestion]
    strengths: List[str]
    weaknesses: List[str]
    keywords_missing: List[str]

class AIOptimizer:
    """AI-powered resume optimization using Claude API"""

    SYSTEM_PROMPT = """You are an expert resume reviewer and career coach. Your task is to analyze resumes and provide actionable suggestions for improvement.

Focus on:
1. Content quality: Impact statements, quantifiable achievements, action verbs
2. Format and structure: ATS compatibility, readability, organization
3. Keywords: Industry-relevant keywords and skills
4. Grammar and language: Professional tone, clarity, conciseness

Always provide specific, actionable suggestions with explanations."""

    def __init__(self, api_key: str):
        self.client = anthropic.Anthropic(api_key=api_key)

    async def analyze(self, resume_text: str) -> ResumeAnalysis:
        """Analyze a resume and generate optimization suggestions"""
        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=4096,
                system=self.SYSTEM_PROMPT,
                messages=[
                    {
                        "role": "user",
                        "content": f"""Please analyze the following resume and provide a JSON response with the following structure:

{{
    "overall_score": <number 1-100>,
    "suggestions": [
        {{
            "category": "<content|format|keyword|grammar|achievement>",
            "section": "<section name>",
            "original_text": "<original text if applicable>",
            "suggested_text": "<suggested improvement>",
            "reason": "<explanation for the suggestion>",
            "priority": <number 1-10>
        }}
    ],
    "strengths": ["<list of resume strengths>"],
    "weaknesses": ["<list of areas for improvement>"],
    "keywords_missing": ["<list of relevant missing keywords>"]
}}

Resume to analyze:

{resume_text}

Remember:
1. Focus on impactful, actionable suggestions
2. Prioritize suggestions that will have the biggest impact
3. Be specific and provide examples
4. Consider ATS (Applicant Tracking System) compatibility
5. Respond ONLY with valid JSON, no additional text"""
                    }
                ]
            )

            # Parse response
            response_text = message.content[0].text
            analysis_data = json.loads(response_text)

            # Convert to dataclass
            suggestions = [
                Suggestion(
                    category=s.get("category", "content"),
                    section=s.get("section", ""),
                    original_text=s.get("original_text", ""),
                    suggested_text=s.get("suggested_text", ""),
                    reason=s.get("reason", ""),
                    priority=s.get("priority", 5)
                )
                for s in analysis_data.get("suggestions", [])
            ]

            return ResumeAnalysis(
                overall_score=analysis_data.get("overall_score", 0),
                suggestions=suggestions,
                strengths=analysis_data.get("strengths", []),
                weaknesses=analysis_data.get("weaknesses", []),
                keywords_missing=analysis_data.get("keywords_missing", [])
            )

        except json.JSONDecodeError as e:
            raise AIOptimizerError(f"Failed to parse AI response: {str(e)}")
        except anthropic.APIError as e:
            raise AIOptimizerError(f"Claude API error: {str(e)}")

    async def optimize_section(
        self,
        section_name: str,
        section_text: str,
        job_description: Optional[str] = None
    ) -> str:
        """Optimize a specific section of the resume"""
        try:
            context = f"Section: {section_name}\n\nOriginal content:\n{section_text}"
            if job_description:
                context += f"\n\nTarget job description:\n{job_description}"

            message = self.client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=1024,
                system="You are a professional resume writer. Rewrite the given section to be more impactful, using strong action verbs and quantifiable achievements where possible. Maintain the same information but present it more effectively. Return only the rewritten text.",
                messages=[
                    {
                        "role": "user",
                        "content": context
                    }
                ]
            )

            return message.content[0].text.strip()

        except anthropic.APIError as e:
            raise AIOptimizerError(f"Claude API error: {str(e)}")

class AIOptimizerError(Exception):
    """Error in AI optimization"""
    pass
