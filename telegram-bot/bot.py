import asyncio
import logging
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.enums import ParseMode
from dotenv import load_dotenv
import os
import aiohttp

load_dotenv()

# Настройка логирования
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Получаем токен из .env
TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
API_BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:8000/api')

if not TOKEN:
    logger.error("TELEGRAM_BOT_TOKEN не найден в .env файле!")
    exit(1)

bot = Bot(token=TOKEN, parse_mode=ParseMode.HTML)
dp = Dispatcher()

# Хранилище подписчиков
subscribers = set()

@dp.message(Command("start"))
async def cmd_start(message: types.Message):
    await message.answer(
        "☕ <b>Barista Tracker Bot</b>\n\n"
        "Добро пожаловать! Бот помогает отслеживать местоположение бариста.\n\n"
        "<b>Доступные команды:</b>\n"
        "/start - начать работу\n"
        "/help - помощь\n"
        "/baristas - список активных бариста\n"
        "/report - отчет за сегодня\n"
        "/subscribe - подписаться на отчеты\n"
        "/unsubscribe - отписаться от отчетов"
    )

@dp.message(Command("help"))
async def cmd_help(message: types.Message):
    await message.answer(
        "<b>📖 Помощь по использованию</b>\n\n"
        "<b>Команды:</b>\n"
        "/baristas - показать активных бариста на карте\n"
        "/report - получить отчет за сегодня\n"
        "/subscribe - подписаться на ежедневные отчеты\n"
        "/unsubscribe - отписаться от отчетов\n\n"
        "<b>Подписка:</b>\n"
        "После подписки вы будете получать отчеты каждый день в 9:00"
    )

@dp.message(Command("baristas"))
async def cmd_baristas(message: types.Message):
    await message.answer("🔍 Поиск активных бариста...")
    
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"{API_BASE_URL}/locations/active-baristas", timeout=10) as response:
                if response.status == 200:
                    data = await response.json()
                    if data:
                        result = "<b>☕ Активные бариста:</b>\n\n"
                        for barista in data:
                            result += f"👤 <b>{barista.get('full_name', '—')}</b>\n"
                            result += f"📍 {barista.get('address', '—')}\n"
                            result += f"⭐ Стаж: {barista.get('experience_years', 0)} лет\n"
                            result += "━━━━━━━━━━━━━━━\n"
                        await message.answer(result)
                    else:
                        await message.answer("📭 Сейчас нет активных бариста")
                else:
                    await message.answer(f"❌ Ошибка получения данных (код: {response.status})")
    except aiohttp.ClientConnectorError:
        await message.answer("❌ Не удалось подключиться к серверу. Убедитесь, что бэкенд запущен.")
    except asyncio.TimeoutError:
        await message.answer("❌ Таймаут подключения. Сервер не отвечает.")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")

@dp.message(Command("report"))
async def cmd_report(message: types.Message):
    await message.answer("📊 Формирую отчет...")
    
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"{API_BASE_URL}/reports/daily", timeout=10) as response:
                if response.status == 200:
                    data = await response.json()
                    if data:
                        report = "<b>📊 Отчет за сегодня</b>\n\n"
                        for barista in data:
                            check_in = barista.get('check_in_time', '—')
                            if check_in and check_in != '—':
                                check_in = check_in[:5]
                            report += f"☕ <b>{barista.get('full_name', '—')}</b>\n"
                            report += f"🕐 Начало: {check_in}\n"
                            report += f"📍 {barista.get('location_address', '—')}\n"
                            report += "━━━━━━━━━━━━━━━\n"
                        await message.answer(report)
                    else:
                        await message.answer("📭 За сегодня нет данных")
                else:
                    await message.answer(f"❌ Ошибка получения данных (код: {response.status})")
    except aiohttp.ClientConnectorError:
        await message.answer("❌ Не удалось подключиться к серверу. Убедитесь, что бэкенд запущен.")
    except asyncio.TimeoutError:
        await message.answer("❌ Таймаут подключения. Сервер не отвечает.")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")

@dp.message(Command("subscribe"))
async def cmd_subscribe(message: types.Message):
    user_id = message.from_user.id
    subscribers.add(user_id)
    await message.answer("✅ Вы подписались на ежедневные отчеты!\n\nОтчеты будут приходить каждый день в 9:00")

@dp.message(Command("unsubscribe"))
async def cmd_unsubscribe(message: types.Message):
    user_id = message.from_user.id
    subscribers.discard(user_id)
    await message.answer("❌ Вы отписались от ежедневных отчетов.")

@dp.message()
async def echo(message: types.Message):
    await message.answer(
        f"❓ Я не понимаю команду: {message.text}\n\n"
        f"Используйте /help для списка доступных команд"
    )

async def main():
    logger.info("🤖 Запуск бота...")
    try:
        me = await bot.get_me()
        logger.info(f"✅ Бот запущен: @{me.username}")
        logger.info(f"📝 Имя: {me.first_name}")
        logger.info(f"🔗 API URL: {API_BASE_URL}")
        
        await dp.start_polling(bot)
    except Exception as e:
        logger.error(f"❌ Ошибка: {e}")

if __name__ == "__main__":
    asyncio.run(main())