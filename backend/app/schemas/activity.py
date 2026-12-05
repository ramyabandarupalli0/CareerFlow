from datetime import datetime
from pydantic import BaseModel, ConfigDict

class ActivityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    application_id: int | None
    activity_type: str
    description: str
    created_at: datetime