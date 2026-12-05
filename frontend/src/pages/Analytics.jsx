import { useCallback, useEffect, useMemo, useState } from 'react';
import analyticsService from '../services/analyticsService';

const STATUS_COLORS = {
  Applied: '#B96F43',
  Assessment: '#CC8052',
  Interview: '#D69A72',
  Offer: '#9A5938',
  Rejected: '#805036',
};

const formatMonth = (value) => {
  if (!value) return value;

  const [year, month] = value.split('-').map(Number);

  if (!year || !month || month < 1 || month > 12) {
    return value;
  }

  return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
};

const formatNumber = (value) =>
  new Intl.NumberFormat('en-IN').format(value || 0);

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await analyticsService.getAnalyticsSummary();
      setSummary(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to load analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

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

  const monthlyData = useMemo(() => {
    if (!summary?.monthly_applications) return [];

    return Object.entries(summary.monthly_applications)
      .map(([month, count]) => ({
        month,
        label: formatMonth(month),
        count: Number(count) || 0,
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [summary]);

  const donutGradient = useMemo(() => {
    const total = statusData.reduce((sum, item) => sum + item.count, 0);

    if (!total) return 'conic-gradient(#292929 0% 100%)';

    let current = 0;

    const segments = statusData.map((item) => {
      const start = current;
      current += (item.count / total) * 100;

      return `${item.color} ${start}% ${current}%`;
    });

    return `conic-gradient(${segments.join(', ')})`;
  }, [statusData]);

  const maxMonthlyCount = Math.max(
    1,
    ...monthlyData.map((item) => item.count)
  );

  const totalStatusApplications = statusData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  if (loading && !summary) {
    return (
      <div className="page-container analytics-page">
        <div className="analytics-loading">
          Loading analytics...
        </div>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="page-container analytics-page">
        <div className="page-header">
          <div>
            <p className="page-eyebrow">PERFORMANCE OVERVIEW</p>
            <h1>Analytics</h1>
          </div>
        </div>

        <div className="analytics-error">
          <h3>Unable to load analytics</h3>
          <p>{error}</p>
          <button
            className="cf-btn cf-btn-primary"
            onClick={fetchAnalytics}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      label: 'Total applications',
      value: summary?.total_applications,
      description: 'Applications tracked',
    },
    {
      label: 'Total interviews',
      value: summary?.total_interviews,
      description: 'Interview rounds',
    },
    {
      label: 'Offers received',
      value: summary?.total_offers,
      description: 'Successful outcomes',
    },
    {
      label: 'Rejections',
      value: summary?.total_rejections,
      description: 'Unsuccessful outcomes',
    },
  ];

  const conversionRate = Math.min(
    100,
    Math.max(0, Number(summary?.conversion_rate) || 0)
  );

  return (
    <div className="page-container analytics-page">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">PERFORMANCE OVERVIEW</p>
          <h1>Analytics</h1>
          <p className="page-description">
            Understand your job search progress and application outcomes.
          </p>
        </div>

        <button
          className="cf-btn cf-btn-primary"
          onClick={fetchAnalytics}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="analytics-inline-error">
          {error}
        </div>
      )}

      <section className="analytics-metrics">
        {metrics.map((metric) => (
          <div className="analytics-metric-card" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{formatNumber(metric.value)}</strong>
            <small>{metric.description}</small>
          </div>
        ))}

        <div className="analytics-metric-card conversion-metric">
          <span>Conversion rate</span>
          <strong>{conversionRate.toFixed(2)}%</strong>
          <div className="conversion-track">
            <div
              className="conversion-fill"
              style={{ width: `${conversionRate}%` }}
            />
          </div>
          <small>Applications resulting in offers</small>
        </div>
      </section>

      <section className="analytics-chart-grid">
        <div className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Applications by status</h2>
              <p>Distribution across your application pipeline</p>
            </div>
            <span className="analytics-panel-total">
              {formatNumber(totalStatusApplications)} total
            </span>
          </div>

          {statusData.length === 0 ? (
            <div className="analytics-chart-empty">
              No application status data available yet.
            </div>
          ) : (
            <div className="status-chart-content">
              <div
                className="status-donut"
                style={{ background: donutGradient }}
              >
                <div className="status-donut-inner">
                  <strong>{formatNumber(totalStatusApplications)}</strong>
                  <span>Applications</span>
                </div>
              </div>

              <div className="status-legend">
                {statusData.map((item) => {
                  const percentage = totalStatusApplications
                    ? (item.count / totalStatusApplications) * 100
                    : 0;

                  return (
                    <div className="status-legend-item" key={item.status}>
                      <span
                        className="status-legend-dot"
                        style={{ background: item.color }}
                      />
                      <span className="status-legend-name">
                        {item.status}
                      </span>
                      <strong>{item.count}</strong>
                      <small>{percentage.toFixed(1)}%</small>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Monthly applications</h2>
              <p>Applications submitted over time</p>
            </div>
          </div>

          {monthlyData.length === 0 ? (
            <div className="analytics-chart-empty">
              No monthly application data available yet.
            </div>
          ) : (
            <div className="monthly-chart">
              {monthlyData.map((item) => {
                const height = Math.max(
                  5,
                  (item.count / maxMonthlyCount) * 100
                );

                return (
                  <div
                    className="monthly-bar-column"
                    key={item.month}
                    title={`${item.label}: ${item.count} applications`}
                  >
                    <strong className="monthly-bar-value">
                      {item.count}
                    </strong>

                    <div className="monthly-bar-track">
                      <div
                        className="monthly-bar"
                        style={{ height: `${height}%` }}
                      />
                    </div>

                    <span className="monthly-bar-label">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="analytics-footnote">
        Conversion rate = offers received ÷ total applications × 100.
      </div>
    </div>
  );
}
