import aiohttp
from typing import List, Dict, Any
from datetime import date
import logging

logger = logging.getLogger(__name__)

class APIClient:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.session = None
    
    async def _get_session(self):
        if not self.session:
            self.session = aiohttp.ClientSession()
        return self.session
    
    async def get_daily_baristas(self, report_date: date) -> List[Dict[str, Any]]:
        try:
            session = await self._get_session()
            url = f"{self.base_url}/reports/daily"
            params = {"date": report_date.isoformat()}
            
            async with session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    return data
                else:
                    logger.error(f"API error: {response.status}")
                    return []
        except Exception as e:
            logger.error(f"Error fetching daily baristas: {e}")
            return []
    
    async def get_barista_location(self, barista_id: str) -> Dict[str, Any]:
        try:
            session = await self._get_session()
            url = f"{self.base_url}/locations/barista/{barista_id}"
            
            async with session.get(url) as response:
                if response.status == 200:
                    return await response.json()
                else:
                    return None
        except Exception as e:
            logger.error(f"Error fetching barista location: {e}")
            return None
    
    async def get_active_baristas(self) -> List[Dict[str, Any]]:
        try:
            session = await self._get_session()
            url = f"{self.base_url}/locations/active-baristas"
            
            async with session.get(url) as response:
                if response.status == 200:
                    return await response.json()
                else:
                    return []
        except Exception as e:
            logger.error(f"Error fetching active baristas: {e}")
            return []
    
    async def get_stats(self) -> Dict[str, Any]:
        try:
            session = await self._get_session()
            url = f"{self.base_url}/stats"
            
            async with session.get(url) as response:
                if response.status == 200:
                    return await response.json()
                else:
                    return {}
        except Exception as e:
            logger.error(f"Error fetching stats: {e}")
            return {}
    
    async def close(self):
        if self.session:
            await self.session.close()