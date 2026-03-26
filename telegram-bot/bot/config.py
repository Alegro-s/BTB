import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
    API_BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:8000/api')
    SUPABASE_URL = os.getenv('SUPABASE_URL')
    SUPABASE_KEY = os.getenv('SUPABASE_KEY')
    ADMIN_CHAT_ID = int(os.getenv('ADMIN_CHAT_ID', 0))
    BOT_USERNAME = os.getenv('BOT_USERNAME', '@barista_tracker_bot')
    
    REPORT_TIME_HOUR = 9
    REPORT_TIME_MINUTE = 0
    
    WELCOME_MESSAGE = """
☕ <b>Добро пожаловать в Barista Tracker Bot!</b>

Я помогаю отслеживать местоположение бариста и предоставляю ежедневные отчеты о их работе.

<b>Доступные команды:</b>
/start - начать работу с ботом
/help - помощь и список команд
/report - получить отчет за сегодня
/report_yesterday - отчет за вчера
/report_date [YYYY-MM-DD] - отчет за конкретную дату
/subscribe - подписаться на ежедневные отчеты
/unsubscribe - отписаться от отчетов

<b>Для администраторов:</b>
/admin_stats - статистика бота
/admin_broadcast - рассылка сообщений
    """
    
    HELP_MESSAGE = """
<b>📖 Помощь по использованию бота</b>

<b>Основные функции:</b>
• Ежедневные отчеты о работе бариста
• Информация о местоположении
• Статистика посещаемости

<b>Формат даты:</b>
/report_date 2024-03-26

<b>Подписка на отчеты:</b>
Подпишитесь на ежедневные отчеты, и бот будет присылать их каждый день в 9:00.

<b>Вопросы и предложения:</b>
Если у вас возникли вопросы или предложения, свяжитесь с администратором.
    """

config = Config()