from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from uuid import UUID

class User(BaseModel):
    id: UUID
    telegram_id: Optional[int]
    email: Optional[str]
    phone: Optional[str]
    full_name: str
    avatar_url: Optional[str]
    role: str
    experience_years: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

class UserCreate(BaseModel):
    telegram_id: Optional[int]
    email: Optional[str]
    phone: Optional[str]
    full_name: str
    role: str = "user"
    experience_years: int = 0

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    experience_years: Optional[int] = None