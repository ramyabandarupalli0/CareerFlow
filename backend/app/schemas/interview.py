from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

InterviewType = Literal[
    "Technical",
    "HR",
    "Managerial",
    "Assessment",
    "Other",
]

InterviewStatus = Literal[
    "Scheduled",
    "Completed",
    "Cancelled",
    "Rescheduled",
]

class InterviewCreate(BaseModel):
    application_id: int
    round_name: str = Field(min_length=2, max_length=100)
    interview_type: InterviewType = "Technical"
    scheduled_at: datetime
    meeting_link: str | None = None
    interviewer_name: str | None = None
    status: InterviewStatus = "Scheduled"
    feedback: str | None = None

class InterviewUpdate(BaseModel):
    round_name: str | None = Field(default=None, min_length=2, max_length=100)
    interview_type: InterviewType | None = None
    scheduled_at: datetime | None = None
    meeting_link: str | None = None
    interviewer_name: str | None = None
    status: InterviewStatus | None = None
    feedback: str | None = None

    @model_validator(mode="after")
    def validate_required_fields(self):
        required_fields={
            "round_name",
            "interview_type",
            "scheduled_at",
            "status",
        }
        for field in required_fields:
            if field in self.model_fields_set and getattr(self,field) is None:
                raise ValueError(f"{field} cannot be null.")
        return self
    
class InterviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    application_id: int
    round_name: str
    interview_type: str
    scheduled_at: datetime
    meeting_link: str | None
    interviewer_name: str | None
    status: str
    feedback: str | None
    created_at: datetime