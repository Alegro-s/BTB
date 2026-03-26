from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from uuid import UUID

class Location(BaseModel):
    id: UUID
    user_id: UUID
    latitude: float
    longitude: float
    address: str
    place_name: Optional[str]
    is_active: bool
    created_at: datetime

class LocationCreate(BaseModel):
    latitude: float
    longitude: float
    address: str
    place_name: Optional[str] = None

class ActiveBarista(BaseModel):
    user_id: UUID
    full_name: str
    avatar_url: Optional[str]
    experience_years: int
    latitude: float
    longitude: float
    address: str
    last_seen: datetime