import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import { API_BASE_URL, systemService } from '../services/api';
import dashboardService from '../services/dashboardService';
import {useAuth} from '../context/AuthContext';

const STATUS_COLORS = {
  Applied: '#B96F43',
  Assessment: '#C18A55',
  Interview: '#D69A72',
  Offer: '#9A5938',
  Rejected: '#805036',
};

const MODULE_LINKS = [
  { name: 'Applications', path: '/applications', description: 'Manage your applications' },
  { name: 'Companies', path: '/companies', description: 'Manage company records' },
  { name: 'Pipeline', path: '/pipeline', description: 'Track application progress' },
  { name: 'Interviews', path: '/interviews', description: 'Manage interview rounds' },
  { name: 'Tasks', path: '/tasks', description: 'Track your job search tasks' },
  { name: 'Analytics', path: '/analytics', description: 'Review your performance' },
  { name: 'Activity Log', path: '/activity', description: 'Review recent changes' },
];

const formatNumber = (value) =>
  new Intl.NumberFormat('en-IN').format(Number(value) || 0);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  const [healthLoading, setHealthLoading] = useState(true);
  const [appHealth, setAppHealth] = useState(null);
  const [appError, setAppError] = useState('');
  const [dbHealth, setDbHealth] = useState(null);
  const [dbError, setDbError] = useState('');
  const {user} = useAuth();

  const fetchDashboard = useCallback(async () => {
    try {
      setDashboardLoading(true);
      setDashboardError('');

      const data = await dashboardService.getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setDashboardError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to load dashboard summary.'
      );
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const checkSystemHealth = useCallback(async () => {
    try {
      setHealthLoading(true);
      setAppError('');
      setDbError('');

      const [appResult, dbResult] = await Promise.allSettled([
        systemService.getAppHealth(),
        systemService.getDatabaseHealth(),
      ]);

      if (appResult.status === 'fulfilled') {
        setAppHealth(appResult.value);
      } else {
        setAppHealth(null);
        setAppError(
          appResult.reason?.message || 'Unable to reach FastAPI backend.'
        );
      }

      if (dbResult.status === 'fulfilled') {
        setDbHealth(dbResult.value);
      } else {
        setDbHealth(dbResult.reason?.data || null);
        setDbError(
          dbResult.reason?.message || 'Unable to verify MySQL connection.'
        );
      }
    } finally {
      setHealthLoading(false);
    }
  }, []);

  const refreshDashboard = () => {
    fetchDashboard();
    checkSystemHealth();
  };

  useEffect(() => {
    fetchDashboard();
    checkSystemHealth();
  }, [fetchDashboard, checkSystemHealth]);

  const statusData = useMemo(() => {
    if (!summary?.applications_by_status) return [];

    return Object.entries(summary.applications_by_status)
      .map(([status, count]) => ({
        status,
        count: Number(count) || 0,
        color: STATUS_COLORS[status] || '#8C8C8C',
      }))
      .filter((item) => item.count > 0);
  }, [summary]);

  const totalStatusApplications = statusData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const donutGradient = useMemo(() => {
    if (!totalStatusApplications) {
      return 'conic-gradient(#292929 0% 100%)';
    }

    let current = 0;

    const segments = statusData.map((item) => {
      const start = current;
      current += (item.count / totalStatusApplications) * 100;
      return `${item.color} ${start}% ${current}%`;
    });

    return `conic-gradient(${segments.join(', ')})`;
  }, [statusData, totalStatusApplications]);

  const activePipeline = ['Applied', 'Assessment', 'Interview'].reduce(
    (total, status) =>
      total + (Number(summary?.applications_by_status?.[status]) || 0),
    0
  );

  const metrics = [
    {
      label: 'Total Applications',
      value: summary?.total_applications,
      description: 'All tracked applications',
      tone: 'default',
    },
    {
      label: 'Active Pipeline',
      value: activePipeline,
      description: 'Applied, assessment and interview',
      tone: 'accent',
    },
    {
      label: 'Total Interviews',
      value: summary?.total_interviews,
      description: 'Interview rounds recorded',
      tone: 'default',
    },
    {
      label: 'Upcoming Interviews',
      value: summary?.upcoming_interviews,
      description: 'Scheduled future interviews',
      tone: 'accent',
    },
    {
      label: 'Offers Received',
      value: summary?.total_offers,
      description: 'Successful outcomes',
      tone: 'success',
    },
    {
      label: 'Rejections',
      value: summary?.total_rejections,
      description: 'Unsuccessful outcomes',
      tone: 'muted',
    },
  ];

  const apiConnected = Boolean(
    appHealth && appHealth.status === 'healthy'
  );
  const dbConnected = Boolean(
    dbHealth && dbHealth.status === 'healthy'
  );

  return (
    <div className="page-container dashboard-page">
      <div className="page-header dashboard-header">
        <div>
          <p className="page-eyebrow">
            Hello, {user?.full_name || 'there'}
          </p>
          <h1>Dashboard</h1>
          <p className="page-description">
            Your application progress, interviews and job search activity at a glance.
          </p>
        </div>

        <button
          type="button"
          className="cf-btn cf-btn-primary"
          onClick={refreshDashboard}
          disabled={dashboardLoading || healthLoading}
        >
          {dashboardLoading || healthLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {dashboardError && (
        <div className="dashboard-error">
          <div>
            <strong>Unable to load dashboard</strong>
            <p>{dashboardError}</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchDashboard}
            disabled={dashboardLoading}
          >
            Try again
          </button>
        </div>
      )}

      <section className="dashboard-metrics" aria-label="Dashboard metrics">
        {metrics.map((metric) => (
          <div
            className={`dashboard-metric-card dashboard-metric-${metric.tone}`}
            key={metric.label}
          >
            <span className="dashboard-metric-label">{metric.label}</span>

            <strong className="dashboard-metric-value">
              {dashboardLoading && !summary
                ? '—'
                : formatNumber(metric.value)}
            </strong>

            <small>{metric.description}</small>
          </div>
        ))}
      </section>

      <section className="dashboard-main-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Application Pipeline</h2>
              <p>Distribution of your applications by current status</p>
            </div>

            <Link to="/pipeline" className="dashboard-text-link">
              View pipeline
            </Link>
          </div>

          {dashboardLoading && !summary ? (
            <div className="dashboard-empty">Loading application data...</div>
          ) : totalStatusApplications === 0 ? (
            <div className="dashboard-empty">
              <h3>Your pipeline is empty</h3>
              <p>Add your first job application to start tracking your progress.</p>
              <Link to="/applications" className="btn btn-primary">
                Add an application
              </Link>
            </div>
          ) : (
            <>
              <div className="dashboard-status-content">
                <div
                  className="dashboard-donut"
                  style={{ background: donutGradient }}
                >
                  <div className="dashboard-donut-inner">
                    <strong>{formatNumber(totalStatusApplications)}</strong>
                    <span>Applications</span>
                  </div>
                </div>

                <div className="dashboard-status-legend">
                  {statusData.map((item) => {
                    const percentage =
                      (item.count / totalStatusApplications) * 100;

                    return (
                      <div className="dashboard-status-row" key={item.status}>
                        <span
                          className="dashboard-status-dot"
                          style={{ background: item.color }}
                        />
                        <span className="dashboard-status-name">
                          {item.status}
                        </span>
                        <strong>{formatNumber(item.count)}</strong>
                        <small>{percentage.toFixed(1)}%</small>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="dashboard-pipeline-bars">
                {statusData.map((item) => {
                  const percentage =
                    (item.count / totalStatusApplications) * 100;

                  return (
                    <div className="dashboard-pipeline-item" key={item.status}>
                      <div className="dashboard-pipeline-label">
                        <span>{item.status}</span>
                        <strong>{percentage.toFixed(1)}%</strong>
                      </div>
                      <div className="dashboard-pipeline-track">
                        <div
                          className="dashboard-pipeline-fill"
                          style={{
                            width: `${percentage}%`,
                            background: item.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="dashboard-panel dashboard-quick-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Quick Access</h2>
              <p>Jump into your workspace modules</p>
            </div>
          </div>

          <div className="dashboard-module-list">
            {MODULE_LINKS.map((module) => (
              <Link
                to={module.path}
                className="dashboard-module-link"
                key={module.path}
              >
                <span>
                  <strong>{module.name}</strong>
                  <small>{module.description}</small>
                </span>
                <span className="dashboard-module-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-panel dashboard-health-panel">
        <div className="dashboard-panel-header">
          <div>
            <h2>System Status</h2>
            <p>Backend and database connectivity</p>
          </div>

          <StatusBadge
            tone={
              healthLoading
                ? 'neutral'
                : apiConnected && dbConnected
                  ? 'success'
                  : 'warning'
            }
            label={
              healthLoading
                ? 'Checking systems'
                : apiConnected && dbConnected
                  ? 'All systems operational'
                  : 'Attention required'
            }
          />
        </div>

        <div className="dashboard-health-grid">
          <div className="dashboard-health-item">
            <div className="dashboard-health-item-heading">
              <strong>FastAPI Backend</strong>
              <StatusBadge
                tone={
                  healthLoading
                    ? 'neutral'
                    : apiConnected
                      ? 'success'
                      : 'error'
                }
                label={
                  healthLoading
                    ? 'Checking'
                    : apiConnected
                      ? 'Connected'
                      : 'Unreachable'
                }
              />
            </div>
            <span>Endpoint: {API_BASE_URL}/api/health</span>
            <span>Version: {appHealth?.version || '—'}</span>
            {appError && <small className="dashboard-health-error">{appError}</small>}
          </div>

          <div className="dashboard-health-item">
            <div className="dashboard-health-item-heading">
              <strong>MySQL Database</strong>
              <StatusBadge
                tone={
                  healthLoading
                    ? 'neutral'
                    : dbConnected
                      ? 'success'
                      : 'warning'
                }
                label={
                  healthLoading
                    ? 'Checking'
                    : dbConnected
                      ? 'Connected'
                      : 'Attention required'
                }
              />
            </div>
            <span>
              Target: {dbHealth?.database || 'careerflow_db'} (
              {dbHealth?.host || '127.0.0.1'}:{dbHealth?.port || 3306})
            </span>
            <span>Server: {dbHealth?.server_version || '—'}</span>
            <span>
              Query latency:{' '}
              {typeof dbHealth?.latency_ms === 'number'
                ? `${dbHealth.latency_ms} ms`
                : '—'}
            </span>
            {dbError && <small className="dashboard-health-error">{dbError}</small>}
          </div>
        </div>
      </section>
    </div>
  );
}
