from fastapi import APIRouter, Depends, HTTPException, Header
from typing import Optional
from datetime import datetime
from ..database import db
from ..utils.helpers import get_current_user, get_current_barista

router = APIRouter(prefix="/shifts", tags=["shifts"])

class ShiftCreate:
    def __init__(self, address: str, latitude: float, longitude: float):
        self.address = address
        self.latitude = latitude
        self.longitude = longitude

@router.post("/check-in")
async def check_in(
    address: str,
    latitude: float,
    longitude: float,
    user_id: str = Depends(get_current_barista)
):
    """Начать смену"""
    try:
        response = db.rpc(
            "check_in_shift",
            {
                "p_user_id": user_id,
                "p_address": address,
                "p_latitude": latitude,
                "p_longitude": longitude
            }
        ).execute()
        
        return {"shift_id": response.data, "status": "checked_in"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/check-out")
async def check_out(user_id: str = Depends(get_current_barista)):
    """Закончить смену"""
    try:
        response = db.table("shifts").update({
            "check_out_time": datetime.now().isoformat(),
            "status": "checked_out"
        }).eq("user_id", user_id).eq("status", "checked_in").execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="No active shift found")
        
        return {"status": "checked_out", "shift": response.data[0]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/active")
async def get_active_shift(user_id: str = Depends(get_current_user)):
    """Получить активную смену"""
    try:
        response = db.table("shifts").select("*").eq("user_id", user_id).eq("status", "checked_in").execute()
        return response.data[0] if response.data else None
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))