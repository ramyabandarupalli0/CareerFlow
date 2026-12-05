import { useCallback, useEffect, useState } from 'react';
import StatusBadge from '../components/common/StatusBadge';
import applicationService from '../services/applicationService';
import companyService from '../services/companyService';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [companies,setCompanies] = useState([]);
  const [search,setSearch] = useState('');
  const [statusFilter,setStatusFilter] = useState('');
  const [employmentFilter,setEmploymentFilter] = useState('');
  const [sortBy,setSortBy] = useState('created_at');
  const [sortOrder,setSortOrder] = useState('desc');
  const [showCompanyModal,setShowCompanyModal] = useState(false);
  
  const [companyForm,setCompanyForm] = useState({
    name:'',
    website:'',
    industry:'',
    location:'',
    description:'',
  });
  const [companyError,setCompanyError] = useState('');
  const [savingCompany,setSavingCompany] = useState(false);

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const initialFormData = {
    company_id: '',
    job_title: '',
    location: '',
    employment_type: '',
    job_url: '',
    salary_min: '',
    salary_max: '',
    salary_currency: 'INR',
    application_date: getTodayDate(),
    status: 'Applied',
    job_description: '',
  };

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingApplicationId, setEditingApplicationId] = useState(null);
  const [deletingApplicationId,setDeletingApplicationId] = useState(null);
  const [deleting,setDeleting] = useState(false);
  
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        employment_type: employmentFilter || undefined,
        sort_by: sortBy,
        order: sortOrder,
      };

      const [applicationData, companyData] = await Promise.all([
        applicationService.getApplications(params),
        companyService.getCompanies(),
      ]);

      setApplications(applicationData);
      setCompanies(companyData);
    } catch (err) {
      setError(
        err.message || 'Unable to load applications. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, employmentFilter, sortBy, sortOrder]);


  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const getCompanyName = (companyId) =>{
    return companies.find((company) => company.id === companyId)?.name || "Unknown Company";
  }
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  const handleEditApplication = (app) => {
    setEditingApplicationId(app.id);

    setFormData({
      company_id: String(app.company_id),
      job_title: app.job_title || '',
      location: app.location || '',
      employment_type: app.employment_type || '',
      job_url: app.job_url || '',
      salary_min: app.salary_min ?? '',
      salary_max: app.salary_max ?? '',
      salary_currency: app.salary_currency || 'INR',
      application_date: app.application_date,
      status: app.status,
      job_description: app.job_description || '',
    });

    setFormError('');
    setShowForm(true);
  };
  const handleDeleteApplication = async (applicationId) =>{
    const confirmed = window.confirm(
      "Are you sure you want to delete this application? This action can't be undone"
    );
    if(!confirmed) return;
    setDeletingApplicationId(applicationId);
    setDeleting('true');
    setError('');
    try{
      await applicationService.deleteApplication(applicationId);
      await fetchApplications();
    }catch(err){
      setError(err.message || 'Unable to delete application.');
    }finally{
      setDeletingApplicationId(null);
      setDeleting(false);
    }
  };
  const handleCreateApplication = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.company_id) {
      setFormError('Please select a company.');
      return;
    }

    if (
      formData.salary_min !== '' &&
      formData.salary_max !== '' &&
      Number(formData.salary_min) > Number(formData.salary_max)
    ) {
      setFormError('Minimum salary cannot exceed maximum salary.');
      return;
    }

    const payload = {
      ...formData,
      company_id: Number(formData.company_id),
      salary_min: formData.salary_min === '' ? null : Number(formData.salary_min),
      salary_max: formData.salary_max === '' ? null : Number(formData.salary_max),
      location: formData.location.trim() || null,
      employment_type: formData.employment_type.trim() || null,
      job_url: formData.job_url.trim() || null,
      job_description: formData.job_description.trim() || null,
    };

    setSaving(true);

    try {
      if(editingApplicationId){
        await applicationService.updateApplication(
          editingApplicationId,
          payload
        );
      }else{
        await applicationService.createApplication(payload);
      }
      setEditingApplicationId(null);
      setFormData(initialFormData);
      setShowForm(false);
      await fetchApplications();
    } catch (err) {
      setFormError(err.message || 'Unable to create application.');
    } finally {
      setSaving(false);
    }
  };
  const handleCompanyChange = (e) => {
    const { name, value } = e.target;

    setCompanyForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCompanyError('');

    if (!companyForm.name.trim()) {
      setCompanyError('Company name is required.');
      return;
    }

    setSavingCompany(true);

    try {
      const payload = {
        name: companyForm.name.trim(),
        website: companyForm.website.trim() || null,
        industry: companyForm.industry.trim() || null,
        location: companyForm.location.trim() || null,
        description: companyForm.description.trim() || null,
      };

      const newCompany = await companyService.createCompany(payload);

      setCompanies((previous) => [...previous, newCompany]);

      setFormData((previous) => ({
        ...previous,
        company_id: String(newCompany.id),
      }));

      setCompanyForm({
        name: '',
        website: '',
        industry: '',
        location: '',
        description: '',
      });

      setShowCompanyModal(false);
    } catch (err) {
      setCompanyError(err.message || 'Unable to create company.');
    } finally {
      setSavingCompany(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Applications</h1>
          <p className="body-text">
            Track and manage all your job applications in one place.
          </p>
        </div>

        <button 
          type="button" 
          className="cf-btn cf-btn-primary"
          onClick={() =>{
            setFormData(initialFormData);
            setFormError('');
            setShowForm(true);
          }}>
          Add Application
        </button>
      </div>

      <section className="stats-grid">
        <div className="cf-card">
          <div className="table-heading">Total Applications</div>
          <div className="stat-value">{applications.length}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Interviews</div>
          <div className="stat-value">
            {applications.filter((app) => app.status === 'Interview').length}
          </div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Offers</div>
          <div className="stat-value">
            {applications.filter((app) => app.status === 'Offer').length}
          </div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Rejected</div>
          <div className="stat-value">
            {applications.filter((app) => app.status === 'Rejected').length}
          </div>
        </div>
      </section>
      {showForm && (
      <section className="cf-card application-form-section">
        <div className="cf-card-header">
          <h2 className="section-heading">
            {editingApplicationId ? 'Edit Application':'Add new Application'}
          </h2>
          <button
            type="button"
            className="cf-btn cf-btn-secondary"
            onClick={() => {
              setShowForm(false);
              setEditingApplicationId(null);
              setFormData(initialFormData);
              setFormError('');
            }
          }
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleCreateApplication}>
          <div className="application-form-grid">
            <div className="form-group">
              <label>Company *</label>
              <div className="company-select-row">
                <select
                  className="cf-input"
                  name="company_id"
                  value={formData.company_id}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select company</option>

                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="cf-btn cf-btn-secondary"
                  onClick={() => {
                    setCompanyError('');
                    setShowCompanyModal(true);
                  }}
                >
                  + New Company
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Job Title *</label>
              <input
                className="cf-input"
                name="job_title"
                value={formData.job_title}
                onChange={handleFormChange}
                placeholder="e.g. Python Developer"
                minLength={2}
                maxLength={200}
                required
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                className="cf-input"
                name="location"
                value={formData.location}
                onChange={handleFormChange}
                placeholder="e.g. Hyderabad"
              />
            </div>

            <div className="form-group">
              <label>Employment Type</label>
              <input
                className="cf-input"
                name="employment_type"
                value={formData.employment_type}
                onChange={handleFormChange}
                placeholder="e.g. Full-time, Internship"
              />
            </div>

            <div className="form-group">
              <label>Job URL</label>
              <input
                type="url"
                className="cf-input"
                name="job_url"
                value={formData.job_url}
                onChange={handleFormChange}
                placeholder="https://..."
              />
            </div>

            <div className="form-group">
              <label>Application Date *</label>
              <input
                type="date"
                className="cf-input"
                name="application_date"
                value={formData.application_date}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Minimum Salary (Annual)</label>
              <input
                type="number"
                className="cf-input"
                name="salary_min"
                value={formData.salary_min}
                onChange={handleFormChange}
                min="0"
                step="0.01"
                placeholder="e.g. 300000"
              />
            </div>

            <div className="form-group">
              <label>Maximum Salary (Annual)</label>
              <input
                type="number"
                className="cf-input"
                name="salary_max"
                value={formData.salary_max}
                onChange={handleFormChange}
                min="0"
                step="0.01"
                placeholder="e.g. 600000"
              />
            </div>

            <div className="form-group">
              <label>Currency</label>
              <select
                className="cf-input"
                name="salary_currency"
                value={formData.salary_currency}
                onChange={handleFormChange}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status *</label>
              <select
                className="cf-input"
                name="status"
                value={formData.status}
                onChange={handleFormChange}
                required
              >
                <option value="Applied">Applied</option>
                <option value="Assessment">Assessment</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="form-group form-group-full">
              <label>Job Description</label>
              <textarea
                className="cf-input"
                name="job_description"
                value={formData.job_description}
                onChange={handleFormChange}
                placeholder="Add job responsibilities or notes..."
                rows={4}
              />
            </div>
          </div>

          {formError && (
            <div className="auth-error application-form-error">
              {formError}
            </div>
          )}

          <div className="application-form-actions">
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="cf-btn cf-btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : editingApplicationId ?'Update Application':'Save Application'}
            </button>
          </div>
        </form>
      </section>
    )}
      <section className="cf-card">
        <div className="application-filters">
          <input
            type="text"
            className="cf-input application-search"
            placeholder="Search job title or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="cf-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Assessment">Assessment</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>

          <input
            type="text"
            className="cf-input"
            placeholder="Employment type..."
            value={employmentFilter}
            onChange={(e) => setEmploymentFilter(e.target.value)}
          />

          <select
            className="cf-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="created_at">Created Date</option>
            <option value="application_date">Application Date</option>
            <option value="job_title">Job Title</option>
            <option value="status">Status</option>
          </select>

          <select
            className="cf-input"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        <div className="cf-card-header">
          <h2 className="section-heading">All Applications</h2>
          <span className="meta-text">
            {applications.length} records
          </span>
        </div>

        {loading && (
          <p className="body-text">Loading applications...</p>
        )}

        {!loading && error && (
          <div className="auth-error">{error}</div>
        )}

        {!loading && !error && applications.length === 0 && (
          <p className="body-text">
            No applications yet. Add your first application to get started.
          </p>
        )}

        {!loading && !error && applications.length > 0 && (
          <div className="table-wrapper">
            <table className="cf-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Employment Type</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td>{app.job_title}</td>
                    <td>{getCompanyName(app.company_id)}</td>
                    <td>{app.location || '—'}</td>
                    <td>{app.employment_type || '—'}</td>
                    <td>
                      {new Date(
                        `${app.application_date}T00:00:00`
                      ).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <StatusBadge
                        label={app.status}
                        tone={
                          app.status === 'Offer'
                            ? 'success'
                            : app.status === 'Rejected'
                              ? 'error'
                              : 'neutral'
                        }
                      />
                    </td>
                    <td>
                      <div className="application-actions">
                        <button
                          type="button"
                          className="cf-btn cf-btn-secondary"
                          onClick={() =>handleEditApplication(app)}>
                            Edit
                        </button>
                        <button
                          type="button"
                          className="cf-btn cf-btn-danger"
                          onClick={() =>handleDeleteApplication(app.id)}
                          disabled={deleting && deletingApplicationId === app.id}
                        >
                          {deleting && deletingApplicationId === app.id ? 'Deleting...':'Delete'}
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
      {showCompanyModal && (
        <div className="modal-overlay">
          <section
            className="cf-card company-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-modal-title"
          >
            <div className="cf-card-header">
              <div>
                <h2 id="company-modal-title" className="section-heading">
                  Add New Company
                </h2>
                <p className="meta-text">
                  Create a company profile for this application.
                </p>
              </div>

              <button
                type="button"
                className="cf-btn cf-btn-secondary"
                onClick={() => setShowCompanyModal(false)}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateCompany}>
              <div className="company-modal-fields">
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    className="cf-input"
                    name="name"
                    value={companyForm.name}
                    onChange={handleCompanyChange}
                    placeholder="e.g. Google"
                    maxLength={200}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="url"
                    className="cf-input"
                    name="website"
                    value={companyForm.website}
                    onChange={handleCompanyChange}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="form-group">
                  <label>Industry</label>
                  <input
                    className="cf-input"
                    name="industry"
                    value={companyForm.industry}
                    onChange={handleCompanyChange}
                    placeholder="e.g. Software"
                  />
                </div>

                <div className="form-group">
                  <label>Location</label>
                  <input
                    className="cf-input"
                    name="location"
                    value={companyForm.location}
                    onChange={handleCompanyChange}
                    placeholder="e.g. Hyderabad"
                  />
                </div>

                <div className="form-group form-group-full">
                  <label>Description</label>
                  <textarea
                    className="cf-input"
                    name="description"
                    value={companyForm.description}
                    onChange={handleCompanyChange}
                    placeholder="Brief company details..."
                    rows={3}
                  />
                </div>
              </div>

              {companyError && (
                <div className="auth-error application-form-error">
                  {companyError}
                </div>
              )}

              <div className="application-form-actions">
                <button
                  type="button"
                  className="cf-btn cf-btn-secondary"
                  onClick={() => setShowCompanyModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="cf-btn cf-btn-primary"
                  disabled={savingCompany}
                >
                  {savingCompany ? 'Saving...' : 'Save Company'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
