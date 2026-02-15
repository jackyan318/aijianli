from fastapi import Depends, HTTPException, Header
from jose import jwt, JWTError
from pydantic import BaseModel
from typing import Optional

from ..config import settings

class AuthUser(BaseModel):
    user_id: str
    role: str

async def verify_token(authorization: Optional[str] = Header(None)) -> AuthUser:
    """Verify JWT token from Authorization header"""
    if not authorization:
        raise HTTPException(
            status_code=401,
            detail={
                "code": "UNAUTHORIZED",
                "message": "No authorization header provided"
            }
        )

    # Extract token from "Bearer <token>"
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail={
                "code": "TOKEN_INVALID",
                "message": "Invalid authorization header format"
            }
        )

    token = parts[1]

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=["HS256"]
        )
        user_id = payload.get("userId")
        if not user_id:
            raise HTTPException(
                status_code=401,
                detail={
                    "code": "TOKEN_INVALID",
                    "message": "Invalid token payload"
                }
            )

        return AuthUser(user_id=user_id, role=payload.get("role", "free"))

    except JWTError as e:
        raise HTTPException(
            status_code=401,
            detail={
                "code": "TOKEN_INVALID",
                "message": f"Token verification failed: {str(e)}"
            }
        )
