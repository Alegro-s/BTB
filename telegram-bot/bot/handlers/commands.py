from aiogram.types import Message
from aiogram.enums import ParseMode
from datetime import datetime, timedelta

from config import config
from services.api_client import APIClient
from services.report_generator import ReportGenerator
from keyboards.inline import get_report_keyboard

api_client = APIClient(config.API_BASE_URL)
report_generator = ReportGenerator()

async def help_handler(message: Message):
    await message.answer(
        config.HELP_MESSAGE,
        parse_mode=ParseMode.HTML
    )

async def report_handler(message: Message):
    await message.answer("📊 Формирую отчет за сегодня...")
    
    try:
        today = datetime.now().date()
        baristas_data = await api_client.get_daily_baristas(today)
        
        if not baristas_data:
            await message.answer("📭 За сегодня нет данных о работе бариста")
            return
        
        report_text = report_generator.generate_report(baristas_data, today)
        await message.answer(report_text, parse_mode=ParseMode.HTML)
        
        for barista in baristas_data:
            if barista.get('avatar_url'):
                await message.answer_photo(
                    barista['avatar_url'],
                    caption=f"👤 <b>{barista['full_name']}</b>",
                    parse_mode=ParseMode.HTML
                )
                
    except Exception as e:
        await message.answer(f"❌ Ошибка при формировании отчета: {str(e)}")

async def report_yesterday_handler(message: Message):
    await message.answer("📊 Формирую отчет за вчера...")
    
    try:
        yesterday = datetime.now().date() - timedelta(days=1)
        baristas_data = await api_client.get_daily_baristas(yesterday)
        
        if not baristas_data:
            await message.answer(f"📭 За {yesterday.strftime('%d.%m.%Y')} нет данных о работе бариста")
            return
        
        report_text = report_generator.generate_report(baristas_data, yesterday)
        await message.answer(report_text, parse_mode=ParseMode.HTML)
                
    except Exception as e:
        await message.answer(f"❌ Ошибка при формировании отчета: {str(e)}")

async def report_date_handler(message: Message):
    args = message.text.split()
    
    if len(args) < 2:
        await message.answer(
            "❌ Укажите дату в формате: /report_date 2024-03-26\n\n"
            "Пример: /report_date 2024-03-25"
        )
        return
    
    try:
        report_date = datetime.strptime(args[1], '%Y-%m-%d').date()
        await message.answer(f"📊 Формирую отчет за {report_date.strftime('%d.%m.%Y')}...")
        
        baristas_data = await api_client.get_daily_baristas(report_date)
        
        if not baristas_data:
            await message.answer(f"📭 За {report_date.strftime('%d.%m.%Y')} нет данных о работе бариста")
            return
        
        report_text = report_generator.generate_report(baristas_data, report_date)
        await message.answer(report_text, parse_mode=ParseMode.HTML)
        
        for barista in baristas_data:
            if barista.get('avatar_url'):
                await message.answer_photo(
                    barista['avatar_url'],
                    caption=f"👤 <b>{barista['full_name']}</b>",
                    parse_mode=ParseMode.HTML
                )
                
    except ValueError:
        await message.answer(
            "❌ Неверный формат даты!\n\n"
            "Используйте формат: /report_date 2024-03-26"
        )
    except Exception as e:
        await message.answer(f"❌ Ошибка при формировании отчета: {str(e)}")