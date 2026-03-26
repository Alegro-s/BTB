import json
from aiogram.types import Message, CallbackQuery
from aiogram.enums import ParseMode
from datetime import datetime, timedelta
import os

from services.api_client import APIClient
from services.report_generator import ReportGenerator
from utils.helpers import load_subscribers, save_subscribers

api_client = APIClient(os.getenv('API_BASE_URL', 'http://localhost:8000/api'))
report_generator = ReportGenerator()

subscribers = set()

async def subscribe_handler(message: Message):
    user_id = message.from_user.id
    subscribers.add(user_id)
    save_subscribers(list(subscribers))
    
    await message.answer(
        "✅ Вы успешно подписались на ежедневные отчеты!\n\n"
        "Каждый день в 9:00 я буду присылать вам отчет о работе бариста.\n\n"
        "Чтобы отписаться, используйте команду /unsubscribe"
    )

async def unsubscribe_handler(message: Message):
    user_id = message.from_user.id
    subscribers.discard(user_id)
    save_subscribers(list(subscribers))
    
    await message.answer(
        "❌ Вы отписались от ежедневных отчетов.\n\n"
        "Чтобы снова подписаться, используйте команду /subscribe"
    )

async def send_daily_report_to_subscribers(bot):
    today = datetime.now().date()
    yesterday = today - timedelta(days=1)
    
    try:
        baristas_data = await api_client.get_daily_baristas(yesterday)
        
        if not baristas_data:
            return
        
        report_text = report_generator.generate_report(baristas_data, yesterday)
        
        for user_id in subscribers:
            try:
                await bot.send_message(
                    user_id,
                    report_text,
                    parse_mode=ParseMode.HTML
                )
                
                for barista in baristas_data:
                    if barista.get('avatar_url'):
                        await bot.send_photo(
                            user_id,
                            barista['avatar_url'],
                            caption=f"👤 <b>{barista['full_name']}</b>",
                            parse_mode=ParseMode.HTML
                        )
                        
            except Exception as e:
                print(f"Error sending to {user_id}: {e}")
                
    except Exception as e:
        print(f"Error generating daily report: {e}")

async def handle_daily_report(callback: CallbackQuery):
    if callback.data == "report_today":
        await send_report_for_date(callback, datetime.now().date())
    elif callback.data == "report_yesterday":
        await send_report_for_date(callback, datetime.now().date() - timedelta(days=1))
    
    await callback.answer()

async def send_report_for_date(callback: CallbackQuery, report_date):
    await callback.message.answer(f"📊 Формирую отчет за {report_date.strftime('%d.%m.%Y')}...")
    
    try:
        baristas_data = await api_client.get_daily_baristas(report_date)
        
        if not baristas_data:
            await callback.message.answer(f"📭 За {report_date.strftime('%d.%m.%Y')} нет данных о работе бариста")
            return
        
        report_text = report_generator.generate_report(baristas_data, report_date)
        await callback.message.answer(report_text, parse_mode=ParseMode.HTML)
        
        for barista in baristas_data:
            if barista.get('avatar_url'):
                await callback.message.answer_photo(
                    barista['avatar_url'],
                    caption=f"👤 <b>{barista['full_name']}</b>",
                    parse_mode=ParseMode.HTML
                )
                
    except Exception as e:
        await callback.message.answer(f"❌ Ошибка при формировании отчета: {str(e)}")