"""
Authentication endpoints.
"""
from datetime import timedelta
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    verify_password,
    get_password_hash,
    verify_token,
)

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")


class Token(BaseModel):
    """Token response."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefresh(BaseModel):
    """Token refresh request."""
    refresh_token: str


class UserCreate(BaseModel):
    """User creation request."""
    email: EmailStr
    password: str
    full_name: str


class UserResponse(BaseModel):
    """User response."""
    id: str
    email: str
    full_name: str
    roles: list[str]
    tenant_id: str


# Mock user data for demo
MOCK_USERS = {
    "admin@aiopsgpt.io": {
        "id": "00000000-0000-0000-0000-000000000001",
        "email": "admin@aiopsgpt.io",
        "hashed_password": get_password_hash("admin123"),
        "full_name": "Admin User",
        "roles": ["admin", "operator"],
        "tenant_id": "00000000-0000-0000-0000-000000000001",
    }
}


@router.post("/login", response_model=Token)
async def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    """Login and get access token."""
    user = MOCK_USERS.get(form_data.username)

    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        subject=user["id"],
        tenant_id=user["tenant_id"],
        roles=user["roles"],
    )
    refresh_token = create_refresh_token(
        subject=user["id"],
        tenant_id=user["tenant_id"],
    )

    return Token(access_token=access_token, refresh_token=refresh_token)


@router.post("/refresh", response_model=Token)
async def refresh_token(request: TokenRefresh):
    """Refresh access token."""
    payload = verify_token(request.refresh_token)

    if not payload or payload.type != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Get user roles (in real impl, fetch from DB)
    user = next(
        (u for u in MOCK_USERS.values() if u["id"] == payload.sub),
        None
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    access_token = create_access_token(
        subject=payload.sub,
        tenant_id=payload.tenant_id,
        roles=user["roles"],
    )
    new_refresh_token = create_refresh_token(
        subject=payload.sub,
        tenant_id=payload.tenant_id,
    )

    return Token(access_token=access_token, refresh_token=new_refresh_token)


@router.get("/me", response_model=UserResponse)
async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    """Get current user info."""
    payload = verify_token(token)

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )

    user = next(
        (u for u in MOCK_USERS.values() if u["id"] == payload.sub),
        None
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    return UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        roles=user["roles"],
        tenant_id=user["tenant_id"],
    )


@router.post("/logout")
async def logout():
    """Logout (invalidate token)."""
    # In real implementation, add token to blacklist
    return {"message": "Logged out successfully"}
