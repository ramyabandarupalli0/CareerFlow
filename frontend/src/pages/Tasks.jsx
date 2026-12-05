
import { useCallback, useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/common/StatusBadge';
import taskService from '../services/taskService';
import applicationService from '../services/applicationService';
import companyService from '../services/companyService';

const TASK_STATUSES = [
  'Pending',
  'In Progress',
  'Completed',
  'Cancelled',
];

const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

const EMPTY_FORM = {
  title: '',
  description: '',
  due_date: '',
  priority: 'Medium',
  status: 'Pending',
  application_id: '',
};

function formatDate(value) {
  if (!value) return '—';

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getApplicationLabel(application, companyMap) {
  const company =
    companyMap.get(Number(application.company_id)) || 'Unknown company';

  return `${company} — ${application.job_title || 'Untitled role'}`;
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [taskData, applicationData, companyData] = await Promise.all([
        taskService.getTasks(),
        applicationService.getApplications(),
        companyService.getCompanies(),
      ]);

      setTasks(taskData);
      setApplications(applicationData);
      setCompanies(companyData);
    } catch (err) {
      setError(err.message || 'Unable to load tasks.');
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

  const getLinkedApplication = (task) =>
    task.application_id == null
      ? null
      : applicationMap.get(Number(task.application_id));

  const getApplicationName = (task) => {
    const application = getLinkedApplication(task);

    if (!application) {
      return task.application_id ? 'Application unavailable' : 'Personal task';
    }

    return getApplicationLabel(application, companyMap);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isOverdue = (task) => {
    if (!task.due_date || ['Completed', 'Cancelled'].includes(task.status)) {
      return false;
    }

    const due = new Date(`${task.due_date}T00:00:00`);
    return !Number.isNaN(due.getTime()) && due < today;
  };

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...tasks]
      .filter((task) => {
        const application = task.application_id == null
          ? null
          : applicationMap.get(Number(task.application_id));

        const companyName = application
          ? companyMap.get(Number(application.company_id)) || ''
          : '';

        const matchesSearch =
          !query ||
          [
            task.title,
            task.description,
            task.priority,
            task.status,
            application?.job_title,
            companyName,
          ].some((value) => value?.toLowerCase().includes(query));

        const matchesStatus =
          statusFilter === 'All' || task.status === statusFilter;

        const matchesPriority =
          priorityFilter === 'All' || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        // Tasks with due dates first, earliest date first.
        if (!a.due_date && !b.due_date) {
          return new Date(b.created_at) - new Date(a.created_at);
        }
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      });
  }, [
    tasks,
    applicationMap,
    companyMap,
    search,
    statusFilter,
    priorityFilter,
  ]);

  const pendingCount = tasks.filter(
    (task) => task.status === 'Pending'
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length;

  const completedCount = tasks.filter(
    (task) => task.status === 'Completed'
  ).length;

  const overdueCount = tasks.filter(isOverdue).length;

  const openCreateForm = () => {
    setEditingTask(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || '',
      description: task.description || '',
      due_date: task.due_date || '',
      priority: task.priority || 'Medium',
      status: task.status || 'Pending',
      application_id:
        task.application_id == null ? '' : String(task.application_id),
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingTask(null);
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

    if (formData.title.trim().length < 2) {
      setFormError('Task title must contain at least 2 characters.');
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      due_date: formData.due_date || null,
      priority: formData.priority,
      status: formData.status,
      application_id: formData.application_id
        ? Number(formData.application_id)
        : null,
    };

    setSaving(true);

    try {
      if (editingTask) {
        await taskService.updateTask(editingTask.id, payload);
      } else {
        await taskService.createTask(payload);
      }

      setShowForm(false);
      setEditingTask(null);
      setFormData(EMPTY_FORM);
      setFormError('');

      await fetchData();
    } catch (err) {
      setFormError(err.message || 'Unable to save task.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;

    const previousStatus = task.status;

    setUpdatingId(task.id);
    setError('');

    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, status: newStatus } : item
      )
    );

    try {
      await taskService.updateTask(task.id, { status: newStatus });
    } catch (err) {
      setTasks((current) =>
        current.map((item) =>
          item.id === task.id
            ? { ...item, status: previousStatus }
            : item
        )
      );

      setError(err.message || 'Unable to update task status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Delete "${task.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(task.id);
    setError('');

    try {
      await taskService.deleteTask(task.id);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Unable to delete task.');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusTone = (status) => {
    if (status === 'Completed') return 'success';
    if (status === 'Cancelled') return 'error';
    return 'neutral';
  };

  const getPriorityTone = (priority) => {
    if (priority === 'High') return 'error';
    if (priority === 'Low') return 'success';
    return 'neutral';
  };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="body-text">
            Stay on top of preparation, follow-ups, and job search deadlines.
          </p>
        </div>

        <button
          type="button"
          className="cf-btn cf-btn-primary"
          onClick={openCreateForm}
        >
          + Add Task
        </button>
      </div>

      <section className="stats-grid tasks-stats">
        <div className="cf-card">
          <div className="table-heading">Pending</div>
          <div className="stat-value">{pendingCount}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">In Progress</div>
          <div className="stat-value">{inProgressCount}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Completed</div>
          <div className="stat-value">{completedCount}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Overdue</div>
          <div className="stat-value">{overdueCount}</div>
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
            className="cf-card task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
          >
            <div className="cf-card-header">
              <div>
                <h2 id="task-form-title" className="section-heading">
                  {editingTask ? 'Edit Task' : 'Create Task'}
                </h2>
                <p className="meta-text">
                  Organize a task and optionally link it to an application.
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
              <div className="task-form-grid">
                <div className="form-group task-form-full">
                  <label htmlFor="task-title">Task Title *</label>
                  <input
                    id="task-title"
                    className="cf-input"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Prepare for technical interview"
                    minLength={2}
                    maxLength={200}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="task-priority">Priority *</label>
                  <select
                    id="task-priority"
                    className="cf-input"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    required
                  >
                    {TASK_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-status">Status *</label>
                  <select
                    id="task-status"
                    className="cf-input"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                  >
                    {TASK_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-due-date">Due Date</label>
                  <input
                    id="task-due-date"
                    type="date"
                    className="cf-input"
                    name="due_date"
                    value={formData.due_date}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="task-application">Related Application</label>
                  <select
                    id="task-application"
                    className="cf-input"
                    name="application_id"
                    value={formData.application_id}
                    onChange={handleChange}
                  >
                    <option value="">No linked application</option>
                    {applications.map((application) => (
                      <option
                        key={application.id}
                        value={application.id}
                      >
                        {getApplicationLabel(application, companyMap)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group task-form-full">
                  <label htmlFor="task-description">Description</label>
                  <textarea
                    id="task-description"
                    className="cf-input"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Add preparation notes, follow-up details, or task instructions..."
                    rows={4}
                  />
                </div>
              </div>

              {formError && (
                <div className="auth-error task-form-error">
                  {formError}
                </div>
              )}

              <div className="task-form-actions">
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
                    : editingTask
                      ? 'Update Task'
                      : 'Create Task'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <section className="cf-card tasks-list-section">
        <div className="tasks-toolbar">
          <div>
            <h2 className="section-heading">Task List</h2>
            <p className="meta-text">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>

          <div className="tasks-filters">
            <input
              type="search"
              className="cf-input tasks-search"
              placeholder="Search tasks or applications..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              className="cf-input tasks-filter-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter tasks by status"
            >
              <option value="All">All statuses</option>
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              className="cf-input tasks-filter-select"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label="Filter tasks by priority"
            >
              <option value="All">All priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="auth-error tasks-error">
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
          <p className="body-text">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="tasks-empty">
            <h3>No tasks created yet</h3>
            <p className="body-text">
              Create tasks for interview preparation, follow-ups, and deadlines.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn-primary"
              onClick={openCreateForm}
            >
              Create Your First Task
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="tasks-empty">
            <h3>No matching tasks</h3>
            <p className="body-text">
              Try changing your search or filters.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setPriorityFilter('All');
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="cf-table tasks-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Related Application</th>
                  <th>Due Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div className="task-title-cell">
                        <strong>{task.title}</strong>
                        {task.description && (
                          <span className="meta-text task-description-preview">
                            {task.description}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>{getApplicationName(task)}</td>

                    <td>
                      <span
                        className={
                          isOverdue(task) ? 'task-overdue' : ''
                        }
                      >
                        {formatDate(task.due_date)}
                        {isOverdue(task) && (
                          <span className="task-overdue-label">Overdue</span>
                        )}
                      </span>
                    </td>

                    <td>
                      <StatusBadge
                        label={task.priority}
                        tone={getPriorityTone(task.priority)}
                      />
                    </td>

                    <td>
                      <select
                        className="cf-input task-status-select"
                        value={task.status}
                        disabled={updatingId === task.id}
                        onChange={(event) =>
                          handleStatusChange(task, event.target.value)
                        }
                        aria-label={`Change status for ${task.title}`}
                      >
                        {TASK_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <div className="task-actions">
                        <button
                          type="button"
                          className="cf-btn cf-btn-secondary"
                          onClick={() => openEditForm(task)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="cf-btn cf-btn-danger"
                          onClick={() => handleDelete(task)}
                          disabled={deletingId === task.id}
                        >
                          {deletingId === task.id ? 'Deleting...' : 'Delete'}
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
