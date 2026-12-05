from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

class UserUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )
    email: EmailStr | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update.")

        if "full_name" in self.model_fields_set and self.full_name is None:
            raise ValueError("Full name cannot be empty.")

        if "email" in self.model_fields_set and self.email is None:
            raise ValueError("Email cannot be empty.")

        return self
