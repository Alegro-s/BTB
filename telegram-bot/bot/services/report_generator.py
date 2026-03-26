from typing import List, Dict, Any
from datetime import date, datetime
from jinja2 import Template
import re

class ReportGenerator:
    def generate_report(self, baristas: List[Dict[str, Any]], report_date: date) -> str:
        
        date_str = report_date.strftime("%d.%m.%Y")
        
        baristas_by_time = sorted(baristas, key=lambda x: x.get('check_in_time', ''), reverse=True)
        
        template = Template("""
<b>📊 Отчет о работе бариста за {{ date }}</b>
<b>👥 Всего бариста: {{ baristas|length }}</b>
<code>{"-" * 40}</code>

{% for barista in baristas %}
<b>☕ {{ barista.full_name }}</b>
{% if barista.phone %}📞 {{ barista.phone }}{% endif %}
{% if barista.check_in_time %}🕐 Начало: {{ format_time(barista.check_in_time) }}{% endif %}
{% if barista.check_out_time %}🕑 Конец: {{ format_time(barista.check_out_time) }}{% endif %}
{% if barista.location_address %}📍 {{ barista.location_address }}{% endif %}
{% if barista.shift_duration %}⏱️ Длительность: {{ format_duration(barista.shift_duration) }}{% endif %}
{% if barista.check_in_time %}
📈 Статус: {% if barista.check_out_time %}✅ Завершена{% else %}🟢 Активна{% endif %}
{% endif %}
<code>{"-" * 40}</code>
{% endfor %}

{% if not baristas %}
📭 За указанную дату нет данных о работе бариста
{% endif %}

📌 <i>Для получения отчета за другую дату используйте команду /report_date YYYY-MM-DD</i>
        """)
        
        def format_time(time_str):
            if not time_str:
                return "—"
            try:
                dt = datetime.fromisoformat(time_str.replace('Z', '+00:00'))
                return dt.strftime("%H:%M")
            except:
                return time_str[:5]
        
        def format_duration(duration_str):
            if not duration_str:
                return "—"
            try:
                match = re.search(r'(\d+):(\d+):(\d+)', duration_str)
                if match:
                    hours = int(match.group(1))
                    minutes = int(match.group(2))
                    if hours > 0:
                        return f"{hours} ч {minutes} мин"
                    else:
                        return f"{minutes} мин"
            except:
                pass
            return duration_str
        
        return template.render(
            date=date_str,
            baristas=baristas_by_time,
            format_time=format_time,
            format_duration=format_duration
        )
    
    def generate_location_report(self, barista: Dict[str, Any]) -> str:
        template = Template("""
<b>📍 {{ barista.full_name }}</b>
{% if barista.address %}
Адрес: {{ barista.address }}
{% endif %}
Координаты: {{ barista.latitude }}, {{ barista.longitude }}
Последнее обновление: {{ format_time(barista.last_seen) }}
        """)
        
        def format_time(time_str):
            if not time_str:
                return "—"
            try:
                dt = datetime.fromisoformat(time_str.replace('Z', '+00:00'))
                return dt.strftime("%H:%M:%S")
            except:
                return time_str
        
        return template.render(
            barista=barista,
            format_time=format_time
        )