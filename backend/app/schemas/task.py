from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

TaskStatus = Literal[
    "Pending",
    "In Progress",
    "Completed",
    "Cancelled",
]

TaskPriority = Literal[
    "Low",
    "Medium",
    "High",
]

class TaskCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    due_date: date | None = None
    priority: TaskPriority = "Medium"
    status: TaskStatus = "Pending"
    application_id: int | None = None

class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = None
    due_date: date | None = None
    priority: TaskPriority | None = None
    status: TaskStatus | None = None
    application_id: int | None = None

    @model_validator(mode="after")
    def validate_required_fields(self):
        required_fields = {
            "title",
            "priority",
            "status",
        }

        for field in required_fields:
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null.")

        return self

class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    due_date: date | None
    priority: str
    status: str
    application_id: int | None
    created_at: datetime