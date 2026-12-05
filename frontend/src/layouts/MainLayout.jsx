
import { useEffect, useMemo, useState } from 'react';
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import {
  ActivityIcon,
  AnalyticsIcon,
  ApplicationsIcon,
  BellIcon,
  BrandMarkIcon,
  CompaniesIcon,
  DashboardIcon,
  InterviewsIcon,
  MenuIcon,
  PipelineIcon,
  SearchIcon,
  SettingsIcon,
  TasksIcon,
} from '../components/common/Icons';

import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', subtitle: 'Overview & live workspace status', icon: DashboardIcon },
  { to: '/applications', label: 'Applications', subtitle: 'Manage job applications', icon: ApplicationsIcon },
  { to: '/companies', label: 'Companies', subtitle: 'Target employers & notes', icon: CompaniesIcon },
  { to: '/pipeline', label: 'Pipeline', subtitle: 'Kanban stage progression', icon: PipelineIcon },
  { to: '/interviews', label: 'Interviews', subtitle: 'Rounds, schedules & outcomes', icon: InterviewsIcon },
  { to: '/tasks', label: 'Tasks', subtitle: 'Follow-ups & action reminders', icon: TasksIcon },
  { to: '/analytics', label: 'Analytics', subtitle: 'Conversion & search performance', icon: AnalyticsIcon },
];

const FOOTER_NAV = [
  { to: '/activity', label: 'Activity Log', subtitle: 'Chronological audit history', icon: ActivityIcon },
  { to: '/settings', label: 'Profile & Settings', subtitle: 'Account & workspace preferences', icon: SettingsIcon },
];

const ALL_ROUTES = [...PRIMARY_NAV, ...FOOTER_NAV];

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const [accountOpen, setAccountOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const userInitials =
    user?.full_name
      ?.split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  useEffect(() => {
    setSidebarOpen(false);
    setAccountOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const filteredRoutes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return [];

    return ALL_ROUTES.filter(
      (route) =>
        route.label.toLowerCase().includes(query) ||
        route.subtitle.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleRouteJump = (path) => {
    navigate(path);
    setSearchQuery('');
    setSearchFocused(false);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <button
        type="button"
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation menu"
        tabIndex={sidebarOpen ? 0 : -1}
      />

      <aside
        id="careerflow-sidebar"
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label="Primary Navigation"
      >
        <div>
          <div className="sidebar-brand">
            <NavLink
              to="/dashboard"
              className="brand-mark"
              onClick={() => setSidebarOpen(false)}
            >
              <div className="brand-emblem">
                <BrandMarkIcon size={16} />
              </div>
              <div>
                <span className="brand-name">CareerFlow</span>
                <span className="brand-tag">Application OS</span>
              </div>
            </NavLink>
          </div>

          <nav className="sidebar-nav-section">
            <div className="sidebar-group-label">Workspace</div>

            {PRIMARY_NAV.map((item) => {
              const IconComponent = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  <IconComponent className="sidebar-link-icon" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <nav
          className="sidebar-footer"
          aria-label="System & Profile Navigation"
        >
          <div className="sidebar-group-label">Account</div>

          {FOOTER_NAV.map((item) => {
            const IconComponent = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <IconComponent className="sidebar-link-icon" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-button mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={sidebarOpen}
              aria-controls="careerflow-sidebar"
            >
              <MenuIcon />
            </button>

            <div className="topbar-title-group">
              <h1 className="topbar-title">CareerFlow</h1>
              <span className="topbar-subtitle">
                Job Application Tracking Platform
              </span>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-search">
              <SearchIcon className="topbar-search-icon" />

              <input
                type="search"
                className="cf-input topbar-search-input"
                placeholder="Jump to module..."
                aria-label="Jump to module"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() =>
                  setTimeout(() => setSearchFocused(false), 150)
                }
              />

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="search-dropdown" role="listbox">
                  {filteredRoutes.length > 0 ? (
                    filteredRoutes.map((route) => (
                      <button
                        key={route.to}
                        type="button"
                        className="search-dropdown-item"
                        onMouseDown={() => handleRouteJump(route.to)}
                      >
                        <span>{route.label}</span>
                        <span className="meta-text">{route.to}</span>
                      </button>
                    ))
                  ) : (
                    <div
                      className="meta-text"
                      style={{ padding: '8px 12px' }}
                    >
                      No matching module found.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="popover-anchor">
              <button
                type="button"
                className="icon-button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="View workspace notifications"
                aria-expanded={notificationsOpen}
              >
                <BellIcon />
              </button>

              {notificationsOpen && (
                <div
                  className="topbar-popover"
                  role="dialog"
                  aria-label="Workspace Notifications"
                >
                  <div
                    className="cf-card-header"
                    style={{ marginBottom: '10px' }}
                  >
                    <span className="card-heading">System Notices</span>
                    <StatusBadge
                      tone="neutral"
                      label="Phase 1"
                      showDot={false}
                    />
                  </div>

                  <p className="body-text" style={{ fontSize: '13px' }}>
                    Foundation shell is active. Task reminders and interview
                    alerts will appear here once notification features are
                    enabled.
                  </p>
                </div>
              )}
            </div>

            <div className="popover-anchor">
              <button
                type="button"
                className="user-pill"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-label="Open account menu"
              >
                <span className="user-avatar">{userInitials}</span>
                <span className="user-pill-label">
                  {user?.full_name || 'Account'}
                </span>
              </button>

              {accountOpen && (
                <div className="topbar-popover account-popover">
                  <div className="account-details">
                    <strong>{user?.full_name}</strong>
                    <span className="meta-text">{user?.email}</span>
                  </div>

                  <div className="account-actions">
                    <button
                      type="button"
                      className="cf-btn cf-btn-secondary"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('/settings');
                      }}
                    >
                      Profile & Settings
                    </button>

                    <button
                      type="button"
                      className="cf-btn cf-btn-secondary"
                      onClick={handleLogout}
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="workspace-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
