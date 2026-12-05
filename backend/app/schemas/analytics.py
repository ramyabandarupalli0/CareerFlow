from pydantic import BaseModel

class AnalyticsSummary(BaseModel):
    total_applications: int
    total_interviews: int
    total_offers: int
    total_rejections: int
    conversion_rate: float
    applications_by_status: dict[str, int]
    monthly_applications: dict[str, int]