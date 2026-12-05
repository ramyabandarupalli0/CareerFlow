import resend

from app.core.config import settings

def send_password_reset_otp(to_email: str, otp: str) -> None:
    resend.api_key = settings.resend_api_key

    params = {
        "from": settings.email_from,
        "to": [to_email],
        "subject": "CareerFlow – Password Reset OTP",
        "html": f"""
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
                <h2 style="color: #29443A;">Reset Your CareerFlow Password</h2>
                <p>You requested a password reset for your CareerFlow account.</p>
                <p>Your verification code is:</p>
                <h1 style="letter-spacing: 8px; color: #29443A;">
                    {otp}
                </h1>
                <p>This OTP expires in 5 minutes.</p>
                <p>If you did not request this, you can safely ignore this email.</p>
                <hr />
                <p style="color: #849389; font-size: 12px;">
                    CareerFlow – Your Job Search. Organized. Tracked. Under Control.
                </p>
            </div>
        """,
    }

    resend.Emails.send(params)
