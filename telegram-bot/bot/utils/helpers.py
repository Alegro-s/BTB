import json
import os
from datetime import datetime
from typing import List

SUBSCRIBERS_FILE = "subscribers.json"

def load_subscribers() -> List[int]:
    if os.path.exists(SUBSCRIBERS_FILE):
        try:
            with open(SUBSCRIBERS_FILE, 'r') as f:
                return json.load(f)
        except:
            return []
    return []

def save_subscribers(subscribers: List[int]):
    with open(SUBSCRIBERS_FILE, 'w') as f:
        json.dump(subscribers, f)

def format_phone(phone: str) -> str:
    if not phone:
        return "Не указан"
    
    cleaned = re.sub(r'\D', '', phone)
    
    if len(cleaned) == 11:
        return f"+{cleaned[0]} ({cleaned[1:4]}) {cleaned[4:7]}-{cleaned[7:9]}-{cleaned[9:]}"
    elif len(cleaned) == 10:
        return f"+7 ({cleaned[0:3]}) {cleaned[3:6]}-{cleaned[6:8]}-{cleaned[8:]}"
    
    return phone

def get_emoji_for_status(status: str) -> str:
    emojis = {
        'checked_in': '🟢',
        'checked_out': '✅',
        'active': '🟢',
        'inactive': '⚪'
    }
    return emojis.get(status, '⚪')

import re