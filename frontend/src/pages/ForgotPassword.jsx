
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestOtp = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const response = await authService.requestPasswordReset(email);
      setMessage(response.message);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Unable to process your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await authService.resetPassword({
        email,
        otp,
        new_password: newPassword,
      });

      setMessage(response.message);

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1500);
    } catch (err) {
      setError(err.message || 'Unable to reset your password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <h1>CareerFlow</h1>
          <p className="body-text">
            Your Job Search. Organized. Tracked. Under Control.
          </p>
        </div>

        <section className="cf-card auth-card">
          {step === 1 ? (
            <>
              <h2 className="section-heading">Forgot your password?</h2>
              <p className="body-text auth-description">
                Enter your registered email address. We'll send you a password
                reset OTP.
              </p>

              {error && <div className="auth-error" role="alert">{error}</div>}

              <form onSubmit={handleRequestOtp} className="auth-form">
                <div className="auth-field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    className="cf-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="cf-btn cf-btn-primary auth-submit"
                  disabled={submitting}
                >
                  {submitting ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="section-heading">Reset your password</h2>
              <p className="body-text auth-description">
                Enter the six-digit OTP sent to {email} and choose a new password.
              </p>

              {message && (
                <div className="auth-success" role="status">
                  {message}
                </div>
              )}

              {error && <div className="auth-error" role="alert">{error}</div>}

              <form onSubmit={handleResetPassword} className="auth-form">
                <div className="auth-field">
                  <label htmlFor="otp">Verification code</label>
                  <input
                    id="otp"
                    className="cf-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="newPassword">New password</label>
                  <input
                    id="newPassword"
                    className="cf-input"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="confirmPassword">Confirm new password</label>
                  <input
                    id="confirmPassword"
                    className="cf-input"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="cf-btn cf-btn-primary auth-submit"
                  disabled={submitting || otp.length !== 6}
                >
                  {submitting ? 'Resetting password...' : 'Reset password'}
                </button>
              </form>
            </>
          )}

          <p className="auth-footer">
            Remember your password? <Link to="/login">Back to sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
