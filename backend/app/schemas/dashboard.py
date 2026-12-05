from datetime import datetime

from pydantic import BaseModel

class DashboardSummary(BaseModel):
    total_applications: int
    total_interviews: int
    upcoming_interviews: int
    total_offers: int
    total_rejections: int
    applications_by_status: dict[str, int]