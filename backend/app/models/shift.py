from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional
from uuid import UUID

class Shift(BaseModel):
    id: UUID
    user_id: UUID
    shift_date: date
    check_in_time: Optional[datetime]
    check_out_time: Optional[datetime]
    location_address: Optional[str]
    location_latitude: Optional[float]
    location_longitude: Optional[float]
    status: str
    created_at: datetime

class ShiftCreate(BaseModel):
    address: str
    latitude: float
    longitude: float

class DailyReportBarista(BaseModel):
    user_id: UUID
    full_name: str
    phone: Optional[str]
    avatar_url: Optional[str]
    check_in_time: Optional[datetime]
    check_out_time: Optional[datetime]
    location_address: Optional[str]
    shift_duration: Optional[str]