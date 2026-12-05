import { useCallback, useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/common/StatusBadge';
import interviewService from '../services/interviewService';
import applicationService from '../services/applicationService';
import companyService from '../services/companyService';

const INTERVIEW_TYPES = [
  'Technical',
  'HR',
  'Managerial',
  'Assessment',
  'Other',
];

const INTERVIEW_STATUSES = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'Rescheduled',
];

const EMPTY_FORM = {
  application_id: '',
  round_name: '',
  interview_type: 'Technical',
  scheduled_at: '',
  meeting_link: '',
  interviewer_name: '',
  status: 'Scheduled',
  feedback: '',
};

function toDateTimeInput(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

function formatDateTime(value) {
  if (!value) return 'Not scheduled';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getApplicationLabel(application, companyMap) {
  const company =
    companyMap.get(Number(application.company_id)) || 'Unknown company';

  return `${company} — ${application.job_title || 'Untitled role'}`;
}

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [interviewData, applicationData, companyData] =
        await Promise.all([
          interviewService.getInterviews(),
          applicationService.getApplications(),
          companyService.getCompanies(),
        ]);

      setInterviews(interviewData);
      setApplications(applicationData);
      setCompanies(companyData);
    } catch (err) {
      setError(err.message || 'Unable to load interviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const companyMap = useMemo(
    () =>
      new Map(
        companies.map((company) => [
          Number(company.id),
          company.name,
        ])
      ),
    [companies]
  );

  const applicationMap = useMemo(
    () =>
      new Map(
        applications.map((application) => [
          Number(application.id),
          application,
        ])
      ),
    [applications]
  );

  const getApplication = (interview) =>
    applicationMap.get(Number(interview.application_id));

  const getApplicationName = (interview) => {
    const application = getApplication(interview);

    if (!application) return 'Application unavailable';

    return getApplicationLabel(application, companyMap);
  };

  const sortedInterviews = useMemo(
    () =>
      [...interviews].sort(
        (a, b) =>
          new Date(a.scheduled_at).getTime() -
          new Date(b.scheduled_at).getTime()
      ),
    [interviews]
  );

  const filteredInterviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedInterviews.filter((interview) => {
      const application = applicationMap.get(
        Number(interview.application_id)
      );

      const companyName = application
        ? companyMap.get(Number(application.company_id)) || ''
        : '';

      const matchesSearch =
        !query ||
        [
          interview.round_name,
          interview.interview_type,
          interview.interviewer_name,
          interview.status,
          application?.job_title,
          companyName,
        ].some((value) => value?.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === 'All' || interview.status === statusFilter;

      const matchesType =
        typeFilter === 'All' || interview.interview_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [
    sortedInterviews,
    applicationMap,
    companyMap,
    search,
    statusFilter,
    typeFilter,
  ]);

  const now = Date.now();

  const upcomingCount = interviews.filter(
    (interview) =>
      ['Scheduled', 'Rescheduled'].includes(interview.status) &&
      new Date(interview.scheduled_at).getTime() >= now
  ).length;

  const completedCount = interviews.filter(
    (interview) => interview.status === 'Completed'
  ).length;

  const cancelledCount = interviews.filter(
    (interview) => interview.status === 'Cancelled'
  ).length;

  const openCreateForm = () => {
    setEditingInterview(null);
    setFormData({
      ...EMPTY_FORM,
      application_id: applications[0]?.id
        ? String(applications[0].id)
        : '',
    });
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (interview) => {
    setEditingInterview(interview);
    setFormData({
      application_id: String(interview.application_id),
      round_name: interview.round_name || '',
      interview_type: interview.interview_type || 'Technical',
      scheduled_at: toDateTimeInput(interview.scheduled_at),
      meeting_link: interview.meeting_link || '',
      interviewer_name: interview.interviewer_name || '',
      status: interview.status || 'Scheduled',
      feedback: interview.feedback || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingInterview(null);
    setFormData(EMPTY_FORM);
    setFormError('');
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!editingInterview && !formData.application_id) {
      setFormError('Select an application for this interview.');
      return;
    }

    if (formData.round_name.trim().length < 2) {
      setFormError('Round name must contain at least 2 characters.');
      return;
    }

    if (!formData.scheduled_at) {
      setFormError('Select an interview date and time.');
      return;
    }

    if (Number.isNaN(new Date(formData.scheduled_at).getTime())) {
      setFormError('Enter a valid interview date and time.');
      return;
    }

    const payload = {
      round_name: formData.round_name.trim(),
      interview_type: formData.interview_type,
      // datetime-local produces a local wall-clock datetime.
      // Send it without a timezone suffix; the API schema accepts datetime.
      scheduled_at: formData.scheduled_at,
      meeting_link: formData.meeting_link.trim() || null,
      interviewer_name: formData.interviewer_name.trim() || null,
      status: formData.status,
      feedback: formData.feedback.trim() || null,
    };

    if (!editingInterview) {
      payload.application_id = Number(formData.application_id);
    }

    setSaving(true);

    try {
      if (editingInterview) {
        await interviewService.updateInterview(
          editingInterview.id,
          payload
        );
      } else {
        await interviewService.createInterview(payload);
      }

      setShowForm(false);
      setEditingInterview(null);
      setFormData(EMPTY_FORM);
      setFormError('');

      await fetchData();
    } catch (err) {
      setFormError(err.message || 'Unable to save interview.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (interview) => {
    const confirmed = window.confirm(
      `Delete the ${interview.round_name} interview? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(interview.id);
    setError('');

    try {
      await interviewService.deleteInterview(interview.id);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Unable to delete interview.');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusTone = (status) => {
    if (status === 'Completed') return 'success';
    if (status === 'Cancelled') return 'error';
    return 'neutral';
  };

  return (
    <div className="interviews-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Interviews</h1>
          <p className="body-text">
            Prepare for every round and keep your interview schedule organized.
          </p>
        </div>

        <button
          type="button"
          className="cf-btn cf-btn-primary"
          onClick={openCreateForm}
          disabled={applications.length === 0}
        >
          + Schedule Interview
        </button>
      </div>

      <section className="stats-grid interviews-stats">
        <div className="cf-card">
          <div className="table-heading">Total Interviews</div>
          <div className="stat-value">{interviews.length}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Upcoming</div>
          <div className="stat-value">{upcomingCount}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Completed</div>
          <div className="stat-value">{completedCount}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Cancelled</div>
          <div className="stat-value">{cancelledCount}</div>
        </div>
      </section>

      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="cf-card interview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interview-form-title"
          >
            <div className="cf-card-header">
              <div>
                <h2 id="interview-form-title" className="section-heading">
                  {editingInterview ? 'Edit Interview' : 'Schedule Interview'}
                </h2>
                <p className="meta-text">
                  Add the round details and interview schedule.
                </p>
              </div>

              <button
                type="button"
                className="cf-btn cf-btn-secondary"
                onClick={closeForm}
                disabled={saving}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="interview-form-grid">
                <div className="form-group interview-form-full">
                  <label htmlFor="interview-application">
                    Job Application *
                  </label>
                  <select
                    id="interview-application"
                    className="cf-input"
                    name="application_id"
                    value={formData.application_id}
                    onChange={handleChange}
                    disabled={Boolean(editingInterview)}
                    required
                  >
                    <option value="">Select an application</option>
                    {applications.map((application) => (
                      <option
                        key={application.id}
                        value={application.id}
                      >
                        {getApplicationLabel(application, companyMap)}
                      </option>
                    ))}
                  </select>
                  {editingInterview && (
                    <span className="meta-text">
                      The linked application cannot be changed when editing.
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="interview-round">Round Name *</label>
                  <input
                    id="interview-round"
                    className="cf-input"
                    name="round_name"
                    value={formData.round_name}
                    onChange={handleChange}
                    placeholder="e.g. Technical Round 1"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="interview-type">Interview Type *</label>
                  <select
                    id="interview-type"
                    className="cf-input"
                    name="interview_type"
                    value={formData.interview_type}
                    onChange={handleChange}
                    required
                  >
                    {INTERVIEW_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="interview-date">Date and Time *</label>
                  <input
                    id="interview-date"
                    type="datetime-local"
                    className="cf-input"
                    name="scheduled_at"
                    value={formData.scheduled_at}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="interview-status">Status *</label>
                  <select
                    id="interview-status"
                    className="cf-input"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                  >
                    {INTERVIEW_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="interview-interviewer">
                    Interviewer Name
                  </label>
                  <input
                    id="interview-interviewer"
                    className="cf-input"
                    name="interviewer_name"
                    value={formData.interviewer_name}
                    onChange={handleChange}
                    placeholder="e.g. Hiring Manager"
                    maxLength={150}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="interview-link">Meeting Link</label>
                  <input
                    id="interview-link"
                    type="url"
                    className="cf-input"
                    name="meeting_link"
                    value={formData.meeting_link}
                    onChange={handleChange}
                    placeholder="https://meet.example.com/..."
                  />
                </div>

                <div className="form-group interview-form-full">
                  <label htmlFor="interview-feedback">
                    Notes and Feedback
                  </label>
                  <textarea
                    id="interview-feedback"
                    className="cf-input"
                    name="feedback"
                    value={formData.feedback}
                    onChange={handleChange}
                    placeholder="Preparation notes, questions, feedback, or outcome..."
                    rows={4}
                  />
                </div>
              </div>

              {formError && (
                <div className="auth-error interview-form-error">
                  {formError}
                </div>
              )}

              <div className="interview-form-actions">
                <button
                  type="button"
                  className="cf-btn cf-btn-secondary"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="cf-btn cf-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingInterview
                      ? 'Update Interview'
                      : 'Schedule Interview'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <section className="cf-card interviews-list-section">
        <div className="interviews-toolbar">
          <div>
            <h2 className="section-heading">Interview Schedule</h2>
            <p className="meta-text">
              Showing {filteredInterviews.length} of {interviews.length} interviews
            </p>
          </div>

          <div className="interviews-filters">
            <input
              type="search"
              className="cf-input interviews-search"
              placeholder="Search company, role, round..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              className="cf-input interviews-filter-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              {INTERVIEW_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              className="cf-input interviews-filter-select"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Filter by interview type"
            >
              <option value="All">All types</option>
              {INTERVIEW_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="auth-error interviews-error">
            <span>{error}</span>
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={() => setError('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <p className="body-text">Loading interviews...</p>
        ) : interviews.length === 0 ? (
          <div className="interviews-empty">
            <h3>No interviews scheduled</h3>
            <p className="body-text">
              Schedule an interview against one of your job applications.
            </p>
            {applications.length === 0 ? (
              <p className="meta-text">
                Add an application first to enable interview scheduling.
              </p>
            ) : (
              <button
                type="button"
                className="cf-btn cf-btn-primary"
                onClick={openCreateForm}
              >
                Schedule Your First Interview
              </button>
            )}
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="interviews-empty">
            <h3>No matching interviews</h3>
            <p className="body-text">
              Try changing your search or filters.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setTypeFilter('All');
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="cf-table interviews-table">
              <thead>
                <tr>
                  <th>Date and Time</th>
                  <th>Company / Role</th>
                  <th>Round</th>
                  <th>Type</th>
                  <th>Interviewer</th>
                  <th>Status</th>
                  <th>Meeting</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInterviews.map((interview) => (
                  <tr key={interview.id}>
                    <td className="interview-date-cell">
                      {formatDateTime(interview.scheduled_at)}
                    </td>

                    <td>
                      <div className="interview-application-cell">
                        <strong>{getApplicationName(interview)}</strong>
                        {getApplication(interview)?.location && (
                          <span className="meta-text">
                            {getApplication(interview).location}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>{interview.round_name}</td>
                    <td>{interview.interview_type}</td>
                    <td>{interview.interviewer_name || '—'}</td>

                    <td>
                      <StatusBadge
                        label={interview.status}
                        tone={getStatusTone(interview.status)}
                      />
                    </td>

                    <td>
                      {interview.meeting_link ? (
                        <a
                          className="interview-meeting-link"
                          href={interview.meeting_link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open link
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>

                    <td>
                      <div className="interview-actions">
                        <button
                          type="button"
                          className="cf-btn cf-btn-secondary"
                          onClick={() => openEditForm(interview)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="cf-btn cf-btn-danger"
                          onClick={() => handleDelete(interview)}
                          disabled={deletingId === interview.id}
                        >
                          {deletingId === interview.id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
