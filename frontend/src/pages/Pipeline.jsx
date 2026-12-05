import { useCallback, useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/common/StatusBadge';
import applicationService from '../services/applicationService';
import companyService from '../services/companyService';

const PIPELINE_STAGES = [
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
];

export default function Pipeline() {
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [applicationData, companyData] = await Promise.all([
        applicationService.getApplications(),
        companyService.getCompanies(),
      ]);

      setApplications(applicationData);
      setCompanies(companyData);
    } catch (err) {
      setError(err.message || 'Unable to load your application pipeline.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const companyMap = useMemo(
    () => new Map(companies.map((company) => [Number(company.id), company.name])),
    [companies]
  );

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return applications;

    return applications.filter((application) => {
      const companyName =
        companyMap.get(Number(application.company_id)) || '';

      return [
        application.job_title,
        companyName,
        application.location,
        application.employment_type,
        application.status,
      ].some((value) => value?.toLowerCase().includes(query));
    });
  }, [applications, companyMap, search]);

  const getStageApplications = (stage) =>
    filteredApplications.filter((application) => application.status === stage);

  const handleStatusChange = async (applicationId, newStatus) => {
    const application = applications.find(
      (item) => item.id === applicationId
    );

    if (!application || application.status === newStatus) return;

    const previousStatus = application.status;

    setUpdatingId(applicationId);
    setError('');

    // Update the UI immediately, then restore the old status if the API fails.
    setApplications((current) =>
      current.map((item) =>
        item.id === applicationId
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      await applicationService.updateApplication(applicationId, {
        status: newStatus,
      });
    } catch (err) {
      setApplications((current) =>
        current.map((item) =>
          item.id === applicationId
            ? { ...item, status: previousStatus }
            : item
        )
      );

      setError(err.message || 'Could not update the application status.');
    } finally {
      setUpdatingId(null);
      setDraggedId(null);
    }
  };

  const handleDragStart = (event, applicationId) => {
    setDraggedId(applicationId);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(applicationId));
  };

  const handleDrop = (event, stage) => {
    event.preventDefault();

    const applicationId = Number(
      event.dataTransfer.getData('text/plain')
    );

    if (applicationId) {
      handleStatusChange(applicationId, stage);
    }

    setDraggedId(null);
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date not set';

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return 'Date not set';

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const totalApplications = applications.length;
  const activeApplications = applications.filter(
    (application) =>
      ['Applied', 'Assessment', 'Interview'].includes(application.status)
  ).length;
  const offers = applications.filter(
    (application) => application.status === 'Offer'
  ).length;
  const rejected = applications.filter(
    (application) => application.status === 'Rejected'
  ).length;

  return (
    <div className="pipeline-page">
      <div className="page-header pipeline-header">
        <div>
          <h1 className="page-title">Application Pipeline</h1>
          <p className="body-text">
            Track every opportunity from application to final outcome.
          </p>
        </div>

        <button
          type="button"
          className="cf-btn cf-btn-primary"
          onClick={fetchData}
          disabled={loading || updatingId !== null}
        >
          Refresh
        </button>
      </div>

      <section className="stats-grid pipeline-stats">
        <div className="cf-card">
          <div className="table-heading">Total Applications</div>
          <div className="stat-value">{totalApplications}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">In Progress</div>
          <div className="stat-value">{activeApplications}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Offers</div>
          <div className="stat-value">{offers}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Rejected</div>
          <div className="stat-value">{rejected}</div>
        </div>
      </section>

      <section className="cf-card pipeline-board-section">
        <div className="pipeline-toolbar">
          <div>
            <h2 className="section-heading">Hiring Stages</h2>
            <p className="meta-text">
              Drag a card to another stage, or use its status selector.
            </p>
          </div>

          <input
            type="search"
            className="cf-input pipeline-search"
            placeholder="Search role, company, location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {error && (
          <div className="auth-error pipeline-error">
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
          <p className="body-text pipeline-message">
            Loading your application pipeline...
          </p>
        ) : applications.length === 0 ? (
          <div className="pipeline-empty">
            <h3>Your pipeline is empty</h3>
            <p className="body-text">
              Add applications first. They'll appear here automatically.
            </p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="pipeline-empty">
            <h3>No matching applications</h3>
            <p className="body-text">
              Try a different search term.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={() => setSearch('')}
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="pipeline-board">
            {PIPELINE_STAGES.map((stage) => {
              const stageApplications = getStageApplications(stage);

              return (
                <section
                  className={`pipeline-column ${
                    draggedId ? 'pipeline-column-ready' : ''
                  }`}
                  key={stage}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => handleDrop(event, stage)}
                >
                  <div className="pipeline-column-header">
                    <div className="pipeline-column-title">
                      <h3>{stage}</h3>
                      <span className="pipeline-count">
                        {stageApplications.length}
                      </span>
                    </div>
                  </div>

                  <div className="pipeline-column-content">
                    {stageApplications.length === 0 ? (
                      <div className="pipeline-column-empty">
                        No applications
                      </div>
                    ) : (
                      stageApplications.map((application) => {
                        const companyName =
                          companyMap.get(Number(application.company_id)) ||
                          'Company not found';

                        return (
                          <article
                            className={`pipeline-card ${
                              draggedId === application.id
                                ? 'pipeline-card-dragging'
                                : ''
                            }`}
                            key={application.id}
                            draggable={updatingId !== application.id}
                            onDragStart={(event) =>
                              handleDragStart(event, application.id)
                            }
                            onDragEnd={() => setDraggedId(null)}
                          >
                            <div className="pipeline-card-top">
                              <div className="pipeline-card-company">
                                {companyName}
                              </div>

                              <StatusBadge
                                label={application.status}
                                tone={
                                  application.status === 'Offer'
                                    ? 'success'
                                    : application.status === 'Rejected'
                                      ? 'error'
                                      : 'neutral'
                                }
                              />
                            </div>

                            <h4>{application.job_title}</h4>

                            <div className="pipeline-card-details">
                              {application.location && (
                                <span>{application.location}</span>
                              )}

                              {application.employment_type && (
                                <span>{application.employment_type}</span>
                              )}

                              <span>
                                Applied: {formatDate(application.application_date)}
                              </span>
                            </div>

                            <div className="pipeline-card-footer">
                              <label
                                htmlFor={`pipeline-status-${application.id}`}
                                className="meta-text"
                              >
                                Move to
                              </label>

                              <select
                                id={`pipeline-status-${application.id}`}
                                className="cf-input pipeline-status-select"
                                value={application.status}
                                disabled={updatingId === application.id}
                                onChange={(event) =>
                                  handleStatusChange(
                                    application.id,
                                    event.target.value
                                  )
                                }
                              >
                                {PIPELINE_STAGES.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {updatingId === application.id && (
                              <div className="pipeline-updating">
                                Updating status...
                              </div>
                            )}
                          </article>
                        );
                      })
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
