"""Template routes for Resume API."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..middleware.auth import verify_token, AuthUser
from ..services.pdf_generator import get_available_templates, TEMPLATES

router = APIRouter()


class TemplateResponse(BaseModel):
    """Template response model."""
    id: str
    name: str
    is_premium: bool
    primary_color: str
    secondary_color: str
    description: str = ""


class TemplateListResponse(BaseModel):
    """Template list response model."""
    success: bool
    data: List[TemplateResponse]


# Template descriptions
TEMPLATE_DESCRIPTIONS = {
    "professional": "Clean and professional look for corporate roles",
    "modern": "Contemporary design with accent colors",
    "minimal": "Simple and elegant for any industry",
    "creative": "Stand out with unique styling (Premium)",
}


@router.get("/templates", response_model=TemplateListResponse)
async def list_templates(
    user: AuthUser = Depends(verify_token)
) -> TemplateListResponse:
    """
    List available resume templates.

    Returns all templates, marking premium ones for free users.
    """
    templates = get_available_templates()

    return TemplateListResponse(
        success=True,
        data=[
            TemplateResponse(
                id=t["id"],
                name=t["name"],
                is_premium=t["is_premium"],
                primary_color=t["primary_color"],
                secondary_color=t["secondary_color"],
                description=TEMPLATE_DESCRIPTIONS.get(t["id"], ""),
            )
            for t in templates
        ]
    )


@router.get("/templates/{template_id}")
async def get_template(
    template_id: str,
    user: AuthUser = Depends(verify_token)
):
    """
    Get details of a specific template.

    Raises 404 if template not found.
    """
    if template_id not in TEMPLATES:
        raise HTTPException(
            status_code=404,
            detail={
                "success": False,
                "error": {
                    "code": "NOT_FOUND",
                    "message": f"Template '{template_id}' not found",
                }
            }
        )

    config = TEMPLATES[template_id]

    return {
        "success": True,
        "data": {
            "id": config.name,
            "name": config.display_name,
            "is_premium": config.is_premium,
            "primary_color": config.primary_color,
            "secondary_color": config.secondary_color,
            "description": TEMPLATE_DESCRIPTIONS.get(template_id, ""),
            "settings": {
                "font_family": config.font_family,
                "font_size_base": config.font_size_base,
                "margins": {
                    "top": config.margin_top,
                    "bottom": config.margin_bottom,
                    "left": config.margin_left,
                    "right": config.margin_right,
                }
            }
        }
    }
