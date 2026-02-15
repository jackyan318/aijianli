"""PDF generation service with multiple template support."""

from typing import Dict, Any, Optional
from dataclasses import dataclass
from io import BytesIO
import os

from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    ListFlowable,
    ListItem,
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY


@dataclass
class TemplateConfig:
    """Template configuration for PDF generation."""
    name: str
    display_name: str
    primary_color: str
    secondary_color: str
    font_family: str
    font_size_base: int
    margin_top: float
    margin_bottom: float
    margin_left: float
    margin_right: float
    is_premium: bool = False


# Predefined template configurations
TEMPLATES: Dict[str, TemplateConfig] = {
    "professional": TemplateConfig(
        name="professional",
        display_name="Professional",
        primary_color="#2563EB",
        secondary_color="#64748B",
        font_family="Helvetica",
        font_size_base=10,
        margin_top=0.75 * inch,
        margin_bottom=0.75 * inch,
        margin_left=0.75 * inch,
        margin_right=0.75 * inch,
        is_premium=False,
    ),
    "modern": TemplateConfig(
        name="modern",
        display_name="Modern",
        primary_color="#10B981",
        secondary_color="#6B7280",
        font_family="Helvetica",
        font_size_base=10,
        margin_top=0.5 * inch,
        margin_bottom=0.5 * inch,
        margin_left=0.6 * inch,
        margin_right=0.6 * inch,
        is_premium=False,
    ),
    "minimal": TemplateConfig(
        name="minimal",
        display_name="Minimal",
        primary_color="#1F2937",
        secondary_color="#9CA3AF",
        font_family="Helvetica",
        font_size_base=10,
        margin_top=1 * inch,
        margin_bottom=1 * inch,
        margin_left=1 * inch,
        margin_right=1 * inch,
        is_premium=False,
    ),
    "creative": TemplateConfig(
        name="creative",
        display_name="Creative",
        primary_color="#7C3AED",
        secondary_color="#EC4899",
        font_family="Helvetica",
        font_size_base=10,
        margin_top=0.5 * inch,
        margin_bottom=0.5 * inch,
        margin_left=0.5 * inch,
        margin_right=0.5 * inch,
        is_premium=True,
    ),
}


class PDFGenerator:
    """Generate PDF resumes from structured data."""

    def __init__(self, template_id: str = "professional"):
        if template_id not in TEMPLATES:
            template_id = "professional"
        self.template_config = TEMPLATES[template_id]
        self.styles = self._create_styles()

    def _create_styles(self) -> Dict[str, ParagraphStyle]:
        """Create paragraph styles based on template config."""
        styles = getSampleStyleSheet()
        config = self.template_config
        primary = colors.HexColor(config.primary_color)
        secondary = colors.HexColor(config.secondary_color)

        # Name style (large, primary color)
        styles.add(ParagraphStyle(
            name='ResumeName',
            fontName=config.font_family + '-Bold',
            fontSize=24,
            textColor=primary,
            spaceAfter=6,
            alignment=TA_LEFT,
        ))

        # Contact info style (smaller, secondary color)
        styles.add(ParagraphStyle(
            name='ResumeContact',
            fontName=config.font_family,
            fontSize=9,
            textColor=secondary,
            spaceAfter=12,
            alignment=TA_LEFT,
        ))

        # Section header style
        styles.add(ParagraphStyle(
            name='SectionHeader',
            fontName=config.font_family + '-Bold',
            fontSize=12,
            textColor=primary,
            spaceBefore=16,
            spaceAfter=8,
            borderPadding=3,
            alignment=TA_LEFT,
        ))

        # Job title style
        styles.add(ParagraphStyle(
            name='JobTitle',
            fontName=config.font_family + '-Bold',
            fontSize=11,
            textColor=colors.black,
            spaceAfter=2,
            alignment=TA_LEFT,
        ))

        # Job details style (company, location, dates)
        styles.add(ParagraphStyle(
            name='JobDetails',
            fontName=config.font_family + '-Oblique',
            fontSize=9,
            textColor=secondary,
            spaceAfter=6,
            alignment=TA_LEFT,
        ))

        # Body text style
        styles.add(ParagraphStyle(
            name='BodyText',
            fontName=config.font_family,
            fontSize=config.font_size_base,
            textColor=colors.black,
            spaceAfter=6,
            leading=14,
            alignment=TA_JUSTIFY,
        ))

        # Bullet style
        styles.add(ParagraphStyle(
            name='BulletText',
            fontName=config.font_family,
            fontSize=config.font_size_base,
            textColor=colors.black,
            leftIndent=20,
            spaceAfter=4,
            leading=14,
            alignment=TA_LEFT,
        ))

        # Summary style
        styles.add(ParagraphStyle(
            name='SummaryText',
            fontName=config.font_family,
            fontSize=config.font_size_base,
            textColor=colors.black,
            spaceAfter=12,
            leading=14,
            alignment=TA_JUSTIFY,
        ))

        return styles

    def generate(self, resume_data: Dict[str, Any]) -> bytes:
        """
        Generate PDF from resume data.

        Args:
            resume_data: Structured resume data

        Returns:
            PDF bytes
        """
        buffer = BytesIO()
        config = self.template_config

        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            topMargin=config.margin_top,
            bottomMargin=config.margin_bottom,
            leftMargin=config.margin_left,
            rightMargin=config.margin_right,
        )

        story = []
        self._build_header(story, resume_data)
        self._build_summary(story, resume_data)
        self._build_experience(story, resume_data)
        self._build_education(story, resume_data)
        self._build_skills(story, resume_data)

        doc.build(story)
        return buffer.getvalue()

    def _build_header(self, story: list, resume_data: Dict[str, Any]) -> None:
        """Build resume header with name and contact info."""
        personal = resume_data.get("personalInfo", {})

        # Name
        name = personal.get("name", "")
        if name:
            story.append(Paragraph(name, self.styles['ResumeName']))

        # Contact info
        contact_parts = []
        if personal.get("email"):
            contact_parts.append(personal["email"])
        if personal.get("phone"):
            contact_parts.append(personal["phone"])
        if personal.get("location"):
            contact_parts.append(personal["location"])

        if contact_parts:
            story.append(Paragraph(" | ".join(contact_parts), self.styles['ResumeContact']))

        # Links
        links = []
        if personal.get("linkedin"):
            links.append(f"LinkedIn: {personal['linkedin']}")
        if personal.get("github"):
            links.append(f"GitHub: {personal['github']}")
        if personal.get("website"):
            links.append(f"Website: {personal['website']}")

        if links:
            story.append(Paragraph(" | ".join(links), self.styles['ResumeContact']))

        story.append(Spacer(1, 12))

    def _build_summary(self, story: list, resume_data: Dict[str, Any]) -> None:
        """Build professional summary section."""
        summary = resume_data.get("summary", "")
        if summary:
            story.append(Paragraph("PROFESSIONAL SUMMARY", self.styles['SectionHeader']))
            story.append(Paragraph(summary, self.styles['SummaryText']))

    def _build_experience(self, story: list, resume_data: Dict[str, Any]) -> None:
        """Build work experience section."""
        experience = resume_data.get("experience", [])
        if not experience:
            return

        story.append(Paragraph("WORK EXPERIENCE", self.styles['SectionHeader']))

        for exp in experience:
            # Job title
            title = exp.get("title", "")
            if title:
                story.append(Paragraph(title, self.styles['JobTitle']))

            # Company, location, dates
            details = []
            if exp.get("company"):
                details.append(exp["company"])
            if exp.get("location"):
                details.append(exp["location"])
            if exp.get("dates"):
                details.append(exp["dates"])

            if details:
                story.append(Paragraph(" | ".join(details), self.styles['JobDetails']))

            # Bullet points
            bullets = exp.get("bullets", [])
            for bullet in bullets:
                story.append(Paragraph(f"• {bullet}", self.styles['BulletText']))

            story.append(Spacer(1, 8))

    def _build_education(self, story: list, resume_data: Dict[str, Any]) -> None:
        """Build education section."""
        education = resume_data.get("education", [])
        if not education:
            return

        story.append(Paragraph("EDUCATION", self.styles['SectionHeader']))

        for edu in education:
            # Degree
            degree = edu.get("degree", "")
            if degree:
                story.append(Paragraph(degree, self.styles['JobTitle']))

            # School and dates
            details = []
            if edu.get("school"):
                details.append(edu["school"])
            if edu.get("dates"):
                details.append(edu["dates"])

            if details:
                story.append(Paragraph(" | ".join(details), self.styles['JobDetails']))

            story.append(Spacer(1, 8))

    def _build_skills(self, story: list, resume_data: Dict[str, Any]) -> None:
        """Build skills section."""
        skills = resume_data.get("skills", [])
        if not skills:
            return

        story.append(Paragraph("SKILLS", self.styles['SectionHeader']))
        story.append(Paragraph(", ".join(skills), self.styles['BodyText']))


def get_available_templates() -> list:
    """Get list of available templates."""
    return [
        {
            "id": config.name,
            "name": config.display_name,
            "is_premium": config.is_premium,
            "primary_color": config.primary_color,
            "secondary_color": config.secondary_color,
        }
        for config in TEMPLATES.values()
    ]


def generate_pdf(resume_data: Dict[str, Any], template_id: str = "professional") -> bytes:
    """
    Generate PDF from resume data using specified template.

    Args:
        resume_data: Structured resume data
        template_id: Template to use

    Returns:
        PDF bytes
    """
    generator = PDFGenerator(template_id)
    return generator.generate(resume_data)


class PDFGeneratorError(Exception):
    """Error generating PDF."""
    pass
