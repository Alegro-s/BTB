from aiogram.types import Message
from aiogram.enums import ParseMode
from aiogram.filters import Command

from config import config
from keyboards.inline import get_main_keyboard

async def start_handler(message: Message):
    user_id = message.from_user.id
    username = message.from_user.username or "Не указан"
    full_name = message.from_user.full_name
    
    print(f"New user: {user_id} (@{username}) - {full_name}")
    
    await message.answer(
        config.WELCOME_MESSAGE,
        reply_markup=get_main_keyboard(),
        parse_mode=ParseMode.HTML
    )
    