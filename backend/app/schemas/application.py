from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field,model_validator

ApplicationStatus = Literal[
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected",
]

class ApplicationCreate(BaseModel):
    company_id: int
    job_title: str = Field(min_length=2, max_length=200)
    location: str | None = None
    employment_type: str | None = None
    job_url: str | None = None
    salary_min: Decimal | None = None
    salary_max: Decimal | None = None
    salary_currency: str = "INR"
    application_date: date
    status: ApplicationStatus = "Applied"
    job_description: str | None = None
    @model_validator(mode="after")
    def validate_salary_range(self):
        if (
            self.salary_min is not None
            and self.salary_max is not None
            and self.salary_min > self.salary_max
        ):
            raise ValueError("Minimum salary cannot exceed maximum salary.")

        return self

class ApplicationUpdate(BaseModel):
    company_id: int | None = None
    job_title: str | None = Field(default=None, min_length=2, max_length=200)
    location: str | None = None
    employment_type: str | None = None
    job_url: str | None = None
    salary_min: Decimal | None = None
    salary_max: Decimal | None = None
    salary_currency: str | None = None
    application_date: date | None = None
    status: ApplicationStatus | None = None
    job_description: str | None = None

    @model_validator(mode="after")
    def validate_required_fields(self):
        required_fields = {
            "company_id",
            "job_title",
            "application_date",
            "status",
            "salary_currency",
        }

        for field in required_fields:
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null.")

        return self
    
    @model_validator(mode="after")
    def validate_salary_range(self):
        if (
            self.salary_min is not None
            and self.salary_max is not None
            and self.salary_min > self.salary_max
        ):
            raise ValueError("Minimum salary cannot exceed maximum salary.")

        return self

class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    job_title: str
    location: str | None
    employment_type: str | None
    job_url: str | None
    salary_min: Decimal | None
    salary_max: Decimal | None
    salary_currency: str
    application_date: date
    status: str
    job_description: str | None
    created_at: datetime
    updated_at: datetime