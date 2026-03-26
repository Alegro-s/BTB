from pydantic import BaseModel
from typing import Optional
from uuid import UUID

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None

class UserAuth(BaseModel):
    telegram_id: int
    user_data: Optional[dict] = None

class UserResponse(BaseModel):
    id: UUID
    telegram_id: Optional[int]
    email: Optional[str]
    phone: Optional[str]
    full_name: str
    avatar_url: Optional[str]
    role: str
    experience_years: int
    is_active: bool