import io
from typing import Optional, Dict, Any
from dataclasses import dataclass

import pdfplumber
from PyPDF2 import PdfReader

@dataclass
class ParsedResume:
    text: str
    pages: int
    metadata: Dict[str, Any]
    sections: Dict[str, str]

class PDFParser:
    """Parse PDF resumes and extract text content"""

    def __init__(self):
        pass

    async def parse(self, content: bytes) -> ParsedResume:
        """Parse PDF content and extract text"""
        try:
            # Use pdfplumber for better text extraction
            text_parts = []
            metadata = {}
            pages = 0

            with pdfplumber.open(io.BytesIO(content)) as pdf:
                pages = len(pdf.pages)
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text_parts.append(page_text)

                # Extract metadata
                if pdf.metadata:
                    metadata = {
                        "title": pdf.metadata.get("title"),
                        "author": pdf.metadata.get("author"),
                        "creator": pdf.metadata.get("creator"),
                        "producer": pdf.metadata.get("producer"),
                    }

            full_text = "\n\n".join(text_parts)

            # Parse sections
            sections = self._parse_sections(full_text)

            return ParsedResume(
                text=full_text,
                pages=pages,
                metadata=metadata,
                sections=sections
            )

        except Exception as e:
            raise PDFParseError(f"Failed to parse PDF: {str(e)}")

    def _parse_sections(self, text: str) -> Dict[str, str]:
        """Parse resume text into common sections"""
        sections = {}

        # Common section headers
        section_patterns = [
            ("summary", ["summary", "profile", "objective", "about"]),
            ("experience", ["experience", "work history", "employment", "professional experience"]),
            ("education", ["education", "academic", "qualifications"]),
            ("skills", ["skills", "competencies", "expertise", "technologies"]),
            ("certifications", ["certifications", "certificates", "credentials"]),
            ("projects", ["projects", "portfolio"]),
            ("languages", ["languages", "language skills"]),
        ]

        lines = text.split("\n")
        current_section = "header"
        current_content = []

        for line in lines:
            line_stripped = line.strip().lower()

            # Check if this line is a section header
            found_section = None
            for section_name, patterns in section_patterns:
                if any(pattern in line_stripped for pattern in patterns):
                    found_section = section_name
                    break

            if found_section:
                # Save previous section
                if current_content:
                    sections[current_section] = "\n".join(current_content).strip()

                current_section = found_section
                current_content = []
            else:
                current_content.append(line)

        # Save last section
        if current_content:
            sections[current_section] = "\n".join(current_content).strip()

        return sections

class PDFParseError(Exception):
    """Error parsing PDF"""
    pass
