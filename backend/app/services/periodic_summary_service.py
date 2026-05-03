from sqlalchemy.orm import Session
from datetime import datetime, timedelta, date
from typing import Optional, List
from ..models.summary import SummaryType
from ..schemas.summary import SummaryCreate
from ..repositories.content_repository import ContentRepository
from ..repositories.summary_repository import SummaryRepository
from .ai_service import AIService


class PeriodicSummaryService:
    def __init__(self, db: Session):
        self.db = db
        self.content_repository = ContentRepository(db)
        self.summary_repository = SummaryRepository(db)
        self.ai_service = AIService()
    
    def generate_weekly_summary(
        self,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        cluster_id: Optional[int] = None
    ):
        if start_date is None:
            today = datetime.now()
            start_date = (today - timedelta(days=today.weekday())).date()
        
        if end_date is None:
            end_date = start_date + timedelta(days=6)
        
        start_datetime = datetime.combine(start_date, datetime.min.time())
        end_datetime = datetime.combine(end_date, datetime.max.time())
        
        contents = self.content_repository.get_by_date_range(start_datetime, end_datetime)
        
        if not contents:
            return None
        
        summary_content = self.ai_service.generate_multi_content_summary(
            contents,
            summary_type="周"
        )
        
        summary_data = SummaryCreate(
            title=f"周总结 ({start_date.strftime('%Y-%m-%d')} 至 {end_date.strftime('%Y-%m-%d')})",
            content=summary_content,
            summary_type=SummaryType.WEEKLY,
            start_date=start_date,
            end_date=end_date,
            cluster_id=cluster_id
        )
        
        return self.summary_repository.create(summary_data)
    
    def generate_monthly_summary(
        self,
        year: Optional[int] = None,
        month: Optional[int] = None,
        cluster_id: Optional[int] = None
    ):
        today = datetime.now()
        if year is None:
            year = today.year
        if month is None:
            month = today.month
        
        start_date = date(year, month, 1)
        if month == 12:
            end_date = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            end_date = date(year, month + 1, 1) - timedelta(days=1)
        
        start_datetime = datetime.combine(start_date, datetime.min.time())
        end_datetime = datetime.combine(end_date, datetime.max.time())
        
        contents = self.content_repository.get_by_date_range(start_datetime, end_datetime)
        
        if not contents:
            return None
        
        summary_content = self.ai_service.generate_multi_content_summary(
            contents,
            summary_type="月"
        )
        
        summary_data = SummaryCreate(
            title=f"月总结 ({year}年{month}月)",
            content=summary_content,
            summary_type=SummaryType.MONTHLY,
            start_date=start_date,
            end_date=end_date,
            cluster_id=cluster_id
        )
        
        return self.summary_repository.create(summary_data)
    
    def generate_custom_summary(
        self,
        start_date: date,
        end_date: date,
        summary_type: SummaryType = SummaryType.AUTO,
        cluster_id: Optional[int] = None
    ):
        start_datetime = datetime.combine(start_date, datetime.min.time())
        end_datetime = datetime.combine(end_date, datetime.max.time())
        
        contents = self.content_repository.get_by_date_range(start_datetime, end_datetime)
        
        if not contents:
            return None
        
        summary_content = self.ai_service.generate_multi_content_summary(
            contents,
            summary_type="自定义"
        )
        
        summary_data = SummaryCreate(
            title=f"总结 ({start_date.strftime('%Y-%m-%d')} 至 {end_date.strftime('%Y-%m-%d')})",
            content=summary_content,
            summary_type=summary_type,
            start_date=start_date,
            end_date=end_date,
            cluster_id=cluster_id
        )
        
        return self.summary_repository.create(summary_data)
