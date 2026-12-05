
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setFullName(user?.full_name || '');
  }, [user?.full_name]);

  const formattedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Not available';

  const handleEdit = () => {
    setFullName(user?.full_name || '');
    setError('');
    setSuccess('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFullName(user?.full_name || '');
    setError('');
    setIsEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const cleanedName = fullName.trim().replace(/\s+/g, ' ');

    if (cleanedName.length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    if (cleanedName.length > 100) {
      setError('Full name cannot exceed 100 characters.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await updateUser({ full_name: cleanedName });

      setFullName(cleanedName);
      setIsEditing(false);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to update your profile. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Profile & Settings</h1>
          <p className="page-description">
            Manage your account information and security.
          </p>
        </div>
      </div>

      {success && (
        <div className="settings-alert settings-alert-success">
          {success}
        </div>
      )}

      {error && (
        <div className="settings-alert settings-alert-error">
          {error}
        </div>
      )}

      <section className="cf-card settings-section">
        <div className="settings-section-header">
          <div>
            <h2>Personal Information</h2>
            <p className="meta-text">
              Your registered CareerFlow account details.
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={handleEdit}
            >
              Edit Profile
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSave}>
            <div className="settings-edit-form">
              <div className="settings-form-field">
                <label htmlFor="settings-full-name">Full Name</label>
                <input
                  id="settings-full-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  maxLength={100}
                  required
                  disabled={saving}
                />
              </div>

              <div className="settings-form-field">
                <label htmlFor="settings-email">Email Address</label>
                <input
                  id="settings-email"
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  disabled
                />
                <span className="settings-field-hint">
                  Email changes require ownership verification.
                </span>
              </div>
            </div>

            <div className="settings-form-actions">
              <button
                type="button"
                className="cf-btn cf-btn-secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="cf-btn cf-btn-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-details">
            <div className="profile-field">
              <span className="meta-text">Full Name</span>
              <strong>{user?.full_name || 'Not available'}</strong>
            </div>

            <div className="profile-field">
              <span className="meta-text">Email Address</span>
              <strong>{user?.email || 'Not available'}</strong>
            </div>

            <div className="profile-field">
              <span className="meta-text">Account Created</span>
              <strong>{formattedDate}</strong>
            </div>

            <div className="profile-field">
              <span className="meta-text">Account Status</span>
              <strong className="account-status">
                {user?.is_active === false ? 'Inactive' : 'Active'}
              </strong>
            </div>
          </div>
        )}
      </section>

      <section className="cf-card settings-section">
        <div className="settings-section-header">
          <div>
            <h2>Account Security</h2>
            <p className="meta-text">
              Information about your account protection.
            </p>
          </div>
        </div>

        <div className="profile-details">
          <div className="profile-field">
            <span className="meta-text">Authentication</span>
            <strong>JWT Bearer Token</strong>
          </div>

          <div className="profile-field">
            <span className="meta-text">Session Expiry</span>
            <strong>30 minutes</strong>
          </div>

          <div className="profile-field">
            <span className="meta-text">Password Recovery</span>
            <strong>OTP via Email</strong>
          </div>

          <div className="profile-field">
            <span className="meta-text">Session Revocation</span>
            <strong>Enabled on password reset</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
