import { Link } from 'react-router-dom';
import '../styles/landing.css';

const features = [
  {
    number: '01',
    title: 'Application Tracking',
    description:
      'Keep every application organized with company details, job roles, dates, and application statuses.',
  },
  {
    number: '02',
    title: 'Visual Job Pipeline',
    description:
      'See where every opportunity stands and move applications through your recruitment stages.',
  },
  {
    number: '03',
    title: 'Interview Management',
    description:
      'Organize interview schedules, rounds, types, and outcomes in one place.',
  },
  {
    number: '04',
    title: 'Task Management',
    description:
      'Keep track of follow-ups, preparation, deadlines, and important job-search activities.',
  },
  {
    number: '05',
    title: 'Performance Analytics',
    description:
      'Understand your application progress with useful metrics and status breakdowns.',
  },
  {
    number: '06',
    title: 'Activity History',
    description:
      'Maintain a clear record of changes and important actions across your job search.',
  },
];

function DashboardPreview() {
  return (
    <div className="landing-preview">
      <div className="preview-sidebar">
        <div className="preview-brand">
          <span className="preview-brand-mark">C</span>
          CareerFlow
        </div>

        <div className="preview-nav active">Overview</div>
        <div className="preview-nav">Applications</div>
        <div className="preview-nav">Companies</div>
        <div className="preview-nav">Pipeline</div>
        <div className="preview-nav">Interviews</div>
        <div className="preview-nav">Tasks</div>
      </div>

      <div className="preview-main">
        <div className="preview-topbar">
          <span>CareerFlow / Overview</span>
          <span className="preview-avatar">R</span>
        </div>

        <div className="preview-content">
          <div className="preview-heading">
            <div>
              <span className="preview-eyebrow">YOUR WORKSPACE</span>
              <h3>Dashboard</h3>
              <p>Your job search at a glance.</p>
            </div>
            <span className="preview-date">Overview</span>
          </div>

          <div className="preview-metrics">
            <div className="preview-metric">
              <span>Total Applications</span>
              <strong>24</strong>
              <small>Across all companies</small>
            </div>
            <div className="preview-metric">
              <span>Interviews</span>
              <strong>08</strong>
              <small>Interview opportunities</small>
            </div>
            <div className="preview-metric">
              <span>Offers</span>
              <strong>02</strong>
              <small>Positive outcomes</small>
            </div>
          </div>

          <div className="preview-lower">
            <div className="preview-panel">
              <div className="preview-panel-heading">
                <strong>Application Pipeline</strong>
                <span>All time</span>
              </div>

              {[
                ['Applied', '12', '55%'],
                ['Assessment', '05', '35%'],
                ['Interview', '04', '45%'],
                ['Offer', '02', '20%'],
                ['Rejected', '01', '15%'],
              ].map(([label, count, width]) => (
                <div className="preview-bar-row" key={label}>
                  <span>{label}</span>
                  <div className="preview-bar-track">
                    <div
                      className="preview-bar-fill"
                      style={{ width }}
                    />
                  </div>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>

            <div className="preview-panel preview-activity">
              <strong>Recent Activity</strong>
              <div className="preview-activity-item">
                <span className="preview-activity-dot" />
                <div>
                  <b>Application added</b>
                  <small>Software Developer</small>
                </div>
              </div>
              <div className="preview-activity-item">
                <span className="preview-activity-dot" />
                <div>
                  <b>Interview scheduled</b>
                  <small>Technical Round</small>
                </div>
              </div>
              <div className="preview-activity-item">
                <span className="preview-activity-dot" />
                <div>
                  <b>Task completed</b>
                  <small>Resume preparation</small>
                </div>
              </div>
            </div>
          </div>

          <div className="preview-disclaimer">
            Illustrative dashboard preview · Sample data
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <Link to="/" className="landing-logo">
          <span className="landing-logo-mark">C</span>
          CareerFlow
        </Link>

        <nav className="landing-nav">
          <a href="#features">Features</a>
          <a href="#workflow">How it works</a>
        </nav>

        <div className="landing-header-actions">
          <Link to="/login" className="landing-login">
            Sign in
          </Link>
          <Link to="/register" className="landing-button landing-button-small">
            Get Started
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-content">
          <span className="landing-eyebrow">
            A BETTER WAY TO MANAGE YOUR JOB SEARCH
          </span>

          <h1>
            Your career journey,
            <span> under control.</span>
          </h1>

          <p>
            Stop managing opportunities across scattered spreadsheets and
            notes. Track applications, organize interviews, manage tasks,
            and understand your progress from one workspace.
          </p>

          <div className="landing-hero-actions">
            <Link to="/register" className="landing-button">
              Get Started <span>→</span>
            </Link>
            <Link to="/login" className="landing-secondary-button">
              Sign in to your workspace
            </Link>
          </div>

          <div className="landing-trust-note">
            One workspace. Every opportunity. Clearer progress.
          </div>
        </div>

        <div className="landing-hero-visual">
          <DashboardPreview />
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span className="landing-eyebrow">WHAT YOU CAN DO</span>
          <h2>Everything your job search needs.</h2>
          <p>
            A connected workspace to manage the moving parts of your career
            journey.
          </p>
        </div>

        <div className="landing-feature-grid">
          {features.map((feature) => (
            <article className="landing-feature-card" key={feature.number}>
              <span className="landing-feature-number">{feature.number}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-workflow" id="workflow">
        <div className="landing-section-heading">
          <span className="landing-eyebrow">A SIMPLE WORKFLOW</span>
          <h2>From application to outcome.</h2>
          <p>
            Keep your job search structured without adding unnecessary
            complexity.
          </p>
        </div>

        <div className="landing-workflow-grid">
          <div className="landing-workflow-step">
            <span>01</span>
            <h3>Add opportunities</h3>
            <p>Record companies, job roles, and application details.</p>
          </div>
          <div className="landing-workflow-step">
            <span>02</span>
            <h3>Manage progress</h3>
            <p>Track stages, interviews, and important follow-up tasks.</p>
          </div>
          <div className="landing-workflow-step">
            <span>03</span>
            <h3>Review results</h3>
            <p>Use analytics and activity history to understand progress.</p>
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <span className="landing-eyebrow">TAKE THE NEXT STEP</span>
        <h2>Make your job search more organized.</h2>
        <p>Bring your opportunities, tasks, and progress into one place.</p>
        <Link to="/register" className="landing-button">
          Create your workspace <span>→</span>
        </Link>
      </section>

      <footer className="landing-footer">
        <Link to="/" className="landing-logo">
          <span className="landing-logo-mark">C</span>
          CareerFlow
        </Link>
        <span>© {new Date().getFullYear()} CareerFlow. Built to organize your career journey.</span>
      </footer>
    </main>
  );
}
