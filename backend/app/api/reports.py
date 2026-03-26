from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import date, datetime, timedelta
from ..database import db

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/daily")
async def get_daily_report(report_date: str = None):
    """Получить отчет за день"""
    try:
        if report_date is None:
            report_date = date.today().isoformat()
        
        response = db.rpc("get_daily_baristas_report", {"p_date": report_date}).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats")
async def get_stats():
    """Получить статистику"""
    try:
        # Общее количество бариста
        total_baristas = db.table("users").select("id", count="exact").eq("role", "barista").execute()
        
        # Активные сегодня
        today = date.today().isoformat()
        active_today = db.table("shifts").select("user_id", count="exact").eq("shift_date", today).execute()
        
        # Всего смен
        total_shifts = db.table("shifts").select("id", count="exact").execute()
        
        # Получаем количество активных сейчас
        active_now = db.rpc("get_active_baristas").execute()
        
        return {
            "total_baristas": total_baristas.count,
            "active_today": active_today.count,
            "total_shifts": total_shifts.count,
            "active_now": len(active_now.data) if active_now.data else 0,
            "date": datetime.now().isoformat()
        }
    except Exception as e:
        return {
            "total_baristas": 0,
            "active_today": 0,
            "total_shifts": 0,
            "active_now": 0,
            "date": datetime.now().isoformat()
        }