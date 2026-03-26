from fastapi import APIRouter, HTTPException, Depends
from typing import Optional
from datetime import datetime, timedelta
import jwt
from ..database import db
from ..config import settings
from ..schemas.user import Token, UserAuth, UserResponse
from ..utils.helpers import create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/telegram", response_model=Token)
async def auth_telegram(auth_data: UserAuth):
    """Аутентификация через Telegram"""
    try:
        telegram_id = auth_data.telegram_id
        user_data = auth_data.user_data or {}
        
        # Ищем пользователя
        response = db.table("users").select("*").eq("telegram_id", telegram_id).execute()
        
        if not response.data:
            # Создаем нового пользователя
            new_user = {
                "telegram_id": telegram_id,
                "full_name": user_data.get("full_name", "Пользователь"),
                "role": user_data.get("role", "user"),
                "experience_years": user_data.get("experience_years", 0),
                "created_at": datetime.now().isoformat(),
                "updated_at": datetime.now().isoformat()
            }
            response = db.table("users").insert(new_user).execute()
        
        user = response.data[0]
        
        # Создаем JWT токен
        access_token = create_access_token(
            data={"sub": str(user["id"]), "role": user["role"]}
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer"
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/me", response_model=UserResponse)
async def get_current_user_route(user_id: str = Depends(get_current_user)):
    """Получить текущего пользователя"""
    try:
        response = db.table("users").select("*").eq("id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="User not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))