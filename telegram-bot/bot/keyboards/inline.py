from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton
from aiogram.utils.keyboard import InlineKeyboardBuilder

def get_main_keyboard() -> InlineKeyboardMarkup:
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="Отчет за сегодня", callback_data="report_today"),
        InlineKeyboardButton(text="Отчет за вчера", callback_data="report_yesterday")
    )
    builder.row(
        InlineKeyboardButton(text="Подписаться", callback_data="subscribe"),
        InlineKeyboardButton(text="Отписаться", callback_data="unsubscribe")
    )
    builder.row(
        InlineKeyboardButton(text="Помощь", callback_data="help")
    )
    return builder.as_markup()

def get_report_keyboard() -> InlineKeyboardMarkup:
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="За сегодня", callback_data="report_today"),
        InlineKeyboardButton(text="За вчера", callback_data="report_yesterday")
    )
    builder.row(
        InlineKeyboardButton(text="За другую дату", callback_data="report_other")
    )
    return builder.as_markup()

def get_subscribe_keyboard() -> InlineKeyboardMarkup:
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="✅ Подписаться", callback_data="subscribe"),
        InlineKeyboardButton(text="❌ Отписаться", callback_data="unsubscribe")
    )
    return builder.as_markup()