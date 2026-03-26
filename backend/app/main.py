from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from datetime import datetime, date
from supabase import create_client
from dotenv import load_dotenv

# Загружаем переменные окружения
load_dotenv()

# Инициализация Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://yizsenqlaccpsqdcaixw.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpenNlbnFsYWNjcHNxZGNhaXh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5NzU5OTYsImV4cCI6MjA4ODU1MTk5Nn0.8Y869GC1DxcQk5qSd8OHfJGbC444EIIWHuIYsqHhTWk")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Создаем приложение
app = FastAPI(title="BaristaTracker", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Создаем папку для статики
os.makedirs("uploads/avatars", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ==================== ROOT ENDPOINTS ====================
@app.get("/")
async def root():
    return {"message": "Barista Tracker API", "status": "running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# ==================== LOCATIONS ENDPOINTS ====================
@app.get("/api/locations/active-baristas")
async def get_active_baristas():
    """Получить список активных бариста на карте"""
    try:
        response = supabase.rpc("get_active_baristas").execute()
        return response.data
    except Exception as e:
        return []

# ==================== REPORTS ENDPOINTS ====================
@app.get("/api/reports/daily")
async def get_daily_report(report_date: str = None):
    """Получить отчет за день"""
    try:
        if report_date is None:
            report_date = date.today().isoformat()
        
        response = supabase.rpc("get_daily_baristas_report", {"p_date": report_date}).execute()
        return response.data
    except Exception as e:
        return []

@app.get("/api/reports/stats")
async def get_stats():
    """Получить статистику"""
    try:
        # Общее количество бариста
        total_baristas = supabase.table("users").select("id", count="exact").eq("role", "barista").execute()
        
        # Активные сегодня
        today = date.today().isoformat()
        active_today = supabase.table("shifts").select("user_id", count="exact").eq("shift_date", today).execute()
        
        # Активные сейчас
        active_now = supabase.rpc("get_active_baristas").execute()
        
        # Всего смен
        total_shifts = supabase.table("shifts").select("id", count="exact").execute()
        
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
            "error": str(e)
        }

# ==================== USERS ENDPOINTS ====================
@app.get("/api/users/{user_id}")
async def get_user(user_id: str):
    """Получить пользователя по ID"""
    try:
        response = supabase.table("users").select("*").eq("id", user_id).execute()
        if response.data:
            return response.data[0]
        return {"error": "User not found"}
    except Exception as e:
        return {"error": str(e)}

# ==================== SHIFTS ENDPOINTS ====================
@app.get("/api/shifts/active")
async def get_active_shift(user_id: str):
    """Получить активную смену пользователя"""
    try:
        response = supabase.table("shifts").select("*").eq("user_id", user_id).eq("status", "checked_in").execute()
        return response.data[0] if response.data else None
    except Exception as e:
        return {"error": str(e)}

# ==================== AUTH ENDPOINTS ====================
@app.post("/api/auth/telegram")
async def auth_telegram(telegram_id: int, full_name: str = "Пользователь", role: str = "user"):
    """Аутентификация через Telegram"""
    try:
        # Ищем пользователя
        response = supabase.table("users").select("*").eq("telegram_id", telegram_id).execute()
        
        if not response.data:
            # Создаем нового пользователя
            new_user = {
                "telegram_id": telegram_id,
                "full_name": full_name,
                "role": role,
                "experience_years": 0,
                "created_at": datetime.now().isoformat(),
                "updated_at": datetime.now().isoformat()
            }
            result = supabase.table("users").insert(new_user).execute()
            user_data = result.data[0] if result.data else None
        else:
            user_data = response.data[0]
        
        return {
            "success": True,
            "user": user_data,
            "message": "Авторизация успешна"
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)