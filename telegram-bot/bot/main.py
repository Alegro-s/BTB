import asyncio
import logging
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import Message, CallbackQuery
from aiogram.enums import ParseMode

from config import config
from handlers.start import start_handler
from handlers.commands import help_handler, report_handler, report_yesterday_handler, report_date_handler
from handlers.daily_report import subscribe_handler, unsubscribe_handler, handle_daily_report
from handlers.admin import admin_stats_handler, admin_broadcast_handler
from services.scheduler import setup_scheduler
from utils.logger import setup_logger

logger = setup_logger()

bot = Bot(token=config.TELEGRAM_BOT_TOKEN, parse_mode=ParseMode.HTML)
dp = Dispatcher()

dp.message.register(start_handler, Command("start"))
dp.message.register(help_handler, Command("help"))
dp.message.register(report_handler, Command("report"))
dp.message.register(report_yesterday_handler, Command("report_yesterday"))
dp.message.register(report_date_handler, Command("report_date"))
dp.message.register(subscribe_handler, Command("subscribe"))
dp.message.register(unsubscribe_handler, Command("unsubscribe"))
dp.message.register(admin_stats_handler, Command("admin_stats"))
dp.message.register(admin_broadcast_handler, Command("admin_broadcast"))

dp.callback_query.register(handle_daily_report)

async def on_startup():
    logger.info("Бот запущен!")
    
    scheduler = setup_scheduler(bot)
    scheduler.start()
    logger.info("Планировщик отчетов запущен")
    
    if config.ADMIN_CHAT_ID:
        await bot.send_message(
            config.ADMIN_CHAT_ID,
            "🤖 <b>Barista Tracker Bot запущен!</b>\n\n"
            "Бот готов к работе и будет отправлять ежедневные отчеты.",
            parse_mode=ParseMode.HTML
        )

async def on_shutdown():
    logger.info("Бот останавливается...")
    await bot.session.close()

async def main():
    try:
        await on_startup()
        await dp.start_polling(bot)
    except Exception as e:
        logger.error(f"Ошибка при запуске бота: {e}")
    finally:
        await on_shutdown()

if __name__ == "__main__":
    asyncio.run(main())