from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime
import logging

from handlers.daily_report import send_daily_report_to_subscribers
from config import config

logger = logging.getLogger(__name__)

def setup_scheduler(bot):
    scheduler = AsyncIOScheduler()
    
    scheduler.add_job(
        send_daily_report_to_subscribers,
        trigger=CronTrigger(
            hour=config.REPORT_TIME_HOUR,
            minute=config.REPORT_TIME_MINUTE
        ),
        args=[bot],
        id="daily_report",
        name="Daily Report Job",
        replace_existing=True
    )
    
    logger.info(
        f"Планировщик настроен. Отчеты будут отправляться "
        f"каждый день в {config.REPORT_TIME_HOUR:02d}:{config.REPORT_TIME_MINUTE:02d}"
    )
    
    # Добавляем тестовую отправку при запуске (опционально)
    scheduler.add_job(
         lambda: logger.info("Scheduler is running..."),
         'interval',
         seconds=30,
         id="heartbeat"
    )
    
    return scheduler