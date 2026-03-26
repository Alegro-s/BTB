from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Header
from typing import Optional
import os
import uuid
from datetime import datetime
from ..database import db
from ..schemas.user import UserResponse
from ..utils.helpers import get_current_user, save_avatar

router = APIRouter(prefix="/users", tags=["users"])

class UserUpdate:
    def __init__(self, full_name: Optional[str] = None, phone: Optional[str] = None, 
                 avatar_url: Optional[str] = None, experience_years: Optional[int] = None):
        self.full_name = full_name
        self.phone = phone
        self.avatar_url = avatar_url
        self.experience_years = experience_years
    
    def dict(self, exclude_unset: bool = False):
        result = {}
        if self.full_name is not None:
            result["full_name"] = self.full_name
        if self.phone is not None:
            result["phone"] = self.phone
        if self.avatar_url is not None:
            result["avatar_url"] = self.avatar_url
        if self.experience_years is not None:
            result["experience_years"] = self.experience_years
        return result

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: str):
    """Получить пользователя по ID"""
    try:
        response = db.table("users").select("*").eq("id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="User not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: str,
    full_name: Optional[str] = None,
    phone: Optional[str] = None,
    avatar_url: Optional[str] = None,
    experience_years: Optional[int] = None,
    current_user_id: str = Depends(get_current_user)
):
    """Обновить пользователя"""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this user")
    
    try:
        update_data = {}
        if full_name is not None:
            update_data["full_name"] = full_name
        if phone is not None:
            update_data["phone"] = phone
        if avatar_url is not None:
            update_data["avatar_url"] = avatar_url
        if experience_years is not None:
            update_data["experience_years"] = experience_years
        
        update_data["updated_at"] = datetime.now().isoformat()
        
        response = db.table("users").update(update_data).eq("id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="User not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{user_id}/avatar")
async def upload_avatar(
    user_id: str,
    file: UploadFile = File(...),
    current_user_id: str = Depends(get_current_user)
):
    """Загрузить аватар"""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        # Сохраняем файл
        avatar_url = await save_avatar(file, user_id)
        
        # Обновляем пользователя
        response = db.table("users").update({
            "avatar_url": avatar_url,
            "updated_at": datetime.now().isoformat()
        }).eq("id", user_id).execute()
        
        return {"url": avatar_url}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))