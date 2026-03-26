from fastapi import APIRouter, Depends, HTTPException, Header
from typing import List
from datetime import datetime
from ..database import db
from ..utils.helpers import get_current_user

router = APIRouter(prefix="/locations", tags=["locations"])

class LocationCreate:
    def __init__(self, latitude: float, longitude: float, address: str, place_name: str = None):
        self.latitude = latitude
        self.longitude = longitude
        self.address = address
        self.place_name = place_name

@router.get("/active-baristas")
async def get_active_baristas():
    """Получить список активных бариста на карте"""
    try:
        response = db.rpc("get_active_baristas").execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/update")
async def update_location(
    latitude: float,
    longitude: float,
    address: str,
    place_name: str = None,
    user_id: str = Depends(get_current_user)
):
    """Обновить местоположение"""
    try:
        data = {
            "user_id": user_id,
            "latitude": latitude,
            "longitude": longitude,
            "address": address,
            "place_name": place_name,
            "created_at": datetime.now().isoformat()
        }
        response = db.table("locations").insert(data).execute()
        return response.data[0] if response.data else {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/barista/{barista_id}")
async def get_barista_location(barista_id: str):
    """Получить последнее местоположение бариста"""
    try:
        response = db.table("locations").select("*").eq("user_id", barista_id).order("created_at", desc=True).limit(1).execute()
        return response.data[0] if response.data else None
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))