from fastapi import HTTPException, Depends, UploadFile, Header
from typing import Optional
import jwt
import os
import uuid
from datetime import datetime, timedelta
from ..config import settings
from ..database import db

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Создать JWT токен"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_token(token: str):
    """Декодировать JWT токен"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None

async def get_current_user(authorization: Optional[str] = Header(None)):
    """Получить текущего пользователя из токена"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid authentication scheme")
    
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    return user_id

async def get_current_barista(authorization: Optional[str] = Header(None)):
    """Получить текущего бариста (проверка роли)"""
    user_id = await get_current_user(authorization)
    response = db.table("users").select("role").eq("id", user_id).execute()
    if not response.data or response.data[0].get("role") != "barista":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return user_id

async def save_avatar(file: UploadFile, user_id: str) -> str:
    """Сохранить аватар"""
    # Проверяем тип файла
    if file.content_type not in ["image/jpeg", "image/png", "image/gif"]:
        raise HTTPException(status_code=400, detail="Invalid file type")
    
    # Создаем имя файла
    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"{user_id}_{uuid.uuid4().hex}.{ext}"
    filepath = f"uploads/avatars/{filename}"
    
    # Сохраняем файл
    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)
    
    # Возвращаем URL
    return f"/uploads/avatars/{filename}"