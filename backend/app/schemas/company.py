from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field,model_validator

class CompanyCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    website: str | None = None
    industry: str | None = None
    location: str | None = None
    description: str | None = None

class CompanyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    website: str | None = None
    industry: str | None = None
    location: str | None = None
    description: str | None = None

    @model_validator(mode="after")
    def validate_required_fields(self):
        if "name" in self.model_fields_set and self.name is None:
            raise ValueError("Company name cannot be null.")
        return self

class CompanyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    website: str | None
    industry: str | None
    location: str | None
    description: str | None
    created_at: datetime