from aiogram.types import Message
from aiogram.enums import ParseMode
from datetime import datetime
import os

from services.api_client import APIClient
from utils.helpers import load_subscribers

api_client = APIClient(os.getenv('API_BASE_URL', 'http://localhost:8000/api'))

async def admin_stats_handler(message: Message):
    user_id = message.from_user.id
    
    if str(user_id) != os.getenv('ADMIN_CHAT_ID'):
        await message.answer("⛔ У вас нет доступа к этой команде")
        return
    
    subscribers = load_subscribers()
    
    try:
        stats = await api_client.get_stats()
    except:
        stats = {"total_baristas": 0, "active_today": 0, "total_shifts": 0}
    
    stats_text = f"""
📊 <b>Статистика Barista Tracker Bot</b>

<b>🤖 Бот:</b>
• Подписчиков: {len(subscribers)}
• Версия: 1.0.0

<b>☕ Бариста:</b>
• Всего: {stats.get('total_baristas', 0)}
• Активны сегодня: {stats.get('active_today', 0)}
• Всего смен: {stats.get('total_shifts', 0)}

<b>📅 Дата:</b> {datetime.now().strftime('%d.%m.%Y %H:%M')}
    """
    
    await message.answer(stats_text, parse_mode=ParseMode.HTML)

async def admin_broadcast_handler(message: Message):
    user_id = message.from_user.id
    
    if str(user_id) != os.getenv('ADMIN_CHAT_ID'):
        await message.answer("⛔ У вас нет доступа к этой команде")
        return
    
    args = message.text.split(maxsplit=1)
    if len(args) < 2:
        await message.answer(
            "📢 <b>Рассылка сообщений</b>\n\n"
            "Использование: /admin_broadcast [текст сообщения]\n\n"
            "Пример: /admin_broadcast Внимание! Технические работы с 23:00 до 00:00",
            parse_mode=ParseMode.HTML
        )
        return
    
    broadcast_text = args[1]
    subscribers = load_subscribers()
    
    if not subscribers:
        await message.answer("❌ Нет подписчиков для рассылки")
        return
    
    await message.answer(f"📨 Начинаю рассылку {len(subscribers)} подписчикам...")
    
    success_count = 0
    fail_count = 0
    
    for subscriber_id in subscribers:
        try:
            await message.bot.send_message(
                subscriber_id,
                f"📢 <b>Важное уведомление</b>\n\n{broadcast_text}",
                parse_mode=ParseMode.HTML
            )
            success_count += 1
        except Exception as e:
            fail_count += 1
            print(f"Failed to send to {subscriber_id}: {e}")
    
    await message.answer(
        f"✅ Рассылка завершена!\n\n"
        f"✓ Успешно: {success_count}\n"
        f"✗ Ошибок: {fail_count}"
    )