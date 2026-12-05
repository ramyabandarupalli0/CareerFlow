from pydantic import BaseModel, EmailStr, Field

class PasswordResetRequest(BaseModel):
    email:EmailStr

class PasswordResetConfirm(BaseModel):
    email:EmailStr
    otp:str = Field(pattern="^\d{6}$")
    new_password:str = Field(min_length=8,max_length=128)