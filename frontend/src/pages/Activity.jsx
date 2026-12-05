import { useCallback, useEffect, useMemo, useState } from 'react';
import activityService from '../services/activityService';
import applicationService from '../services/applicationService';

const formatDate = (value) => {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getActivityStyle = (type) => {
  const value = (type || '').toLowerCase();

  if (value.includes('create') || value.includes('add')) {
    return { label: 'Created', tone: 'success' };
  }

  if (value.includes('update') || value.includes('edit')) {
    return { label: 'Updated', tone: 'info' };
  }

  if (value.includes('delete') || value.includes('remove')) {
    return { label: 'Deleted', tone: 'danger' };
  }

  if (value.includes('interview')) {
    return { label: 'Interview', tone: 'warning' };
  }

  if (value.includes('status')) {
    return { label: 'Status Change', tone: 'info' };
  }

  return {
    label: type || 'Activity',
    tone: 'neutral',
  };
};

export default function Activity() {
  const [activities, setActivities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [activityData, applicationData] = await Promise.all([
        activityService.getActivities(),
        applicationService.getApplications(),
      ]);

      setActivities(Array.isArray(activityData) ? activityData : []);
      setApplications(Array.isArray(applicationData) ? applicationData : []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to load activity history.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const applicationMap = useMemo(() => {
    return new Map(
      applications.map((application) => [
        application.id,
        application,
      ])
    );
  }, [applications]);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const style = getActivityStyle(activity.activity_type);
      const application = applicationMap.get(activity.application_id);

      const matchesFilter =
        filter === 'All' || style.label === filter;

      const searchableText = [
        activity.description,
        activity.activity_type,
        application?.job_title,
        application?.company_name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.toLowerCase().trim()
      );

      return matchesFilter && matchesSearch;
    });
  }, [activities, applicationMap, filter, search]);

  const counts = useMemo(() => {
    return {
      total: activities.length,
      created: activities.filter((item) =>
        ['create', 'add'].some((word) =>
          (item.activity_type || '').toLowerCase().includes(word)
        )
      ).length,
      updated: activities.filter((item) =>
        ['update', 'edit'].some((word) =>
          (item.activity_type || '').toLowerCase().includes(word)
        )
      ).length,
      statusChanges: activities.filter((item) =>
        (item.activity_type || '').toLowerCase().includes('status')
      ).length,
    };
  }, [activities]);

  const filters = ['All', 'Created', 'Updated', 'Deleted','Status Change'];

  return (
    <div className="page-container activity-page">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">WORKSPACE HISTORY</p>
          <h1>Activity</h1>
          <p className="page-description">
            A chronological record of changes across your job search.
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={fetchData}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="activity-stats">
        <div className="activity-stat-card">
          <span>Total activities</span>
          <strong>{counts.total}</strong>
        </div>

        <div className="activity-stat-card">
          <span>Created</span>
          <strong>{counts.created}</strong>
        </div>

        <div className="activity-stat-card">
          <span>Updated</span>
          <strong>{counts.updated}</strong>
        </div>
        <div className="activity-stat-card">
          <span>Status Changes</span>
          <strong>{counts.statusChange}</strong>
        </div>
      </div>

      <div className="activity-toolbar">
        <input
          type="search"
          className="form-input activity-search"
          placeholder="Search activity..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="activity-filters">
          {filters.map((item) => (
            <button
              key={item}
              className={`activity-filter ${
                filter === item ? 'active' : ''
              }`}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="activity-error">
          <p>{error}</p>
          <button className="btn btn-secondary" onClick={fetchData}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="activity-empty">
          Loading activity history...
        </div>
      ) : !error && filteredActivities.length === 0 ? (
        <div className="activity-empty">
          <h3>No activities found</h3>
          <p>
            {activities.length === 0
              ? 'Your activity history will appear here as you use CareerFlow.'
              : 'Try changing your search or filter.'}
          </p>
        </div>
      ) : (
        !error && (
          <div className="activity-timeline">
            {filteredActivities.map((activity) => {
              const style = getActivityStyle(activity.activity_type);
              const application = applicationMap.get(
                activity.application_id
              );

              return (
                <article
                  className="activity-item"
                  key={activity.id}
                >
                  <div className={`activity-marker ${style.tone}`} />

                  <div className="activity-card">
                    <div className="activity-card-top">
                      <span className={`activity-type ${style.tone}`}>
                        {style.label}
                      </span>

                      <time>{formatDate(activity.created_at)}</time>
                    </div>

                    <p className="activity-description">
                      {activity.description}
                    </p>

                    {activity.application_id && (
                      <div className="activity-related">
                        {application ? (
                          <>
                            <span>Related application</span>
                            <strong>
                              {application.job_title}
                              {application.company_name
                                ? ` · ${application.company_name}`
                                : ''}
                            </strong>
                          </>
                        ) : (
                          <span>
                            Application #{activity.application_id}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
