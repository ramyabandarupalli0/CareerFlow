import { useCallback, useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/common/StatusBadge';
import companyService from '../services/companyService';
import applicationService from '../services/applicationService';

const EMPTY_FORM = {
  name: '',
  website: '',
  industry: '',
  location: '',
  description: '',
};

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [deletingCompanyId, setDeletingCompanyId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [companyData, applicationData] = await Promise.all([
        companyService.getCompanies(),
        applicationService.getApplications(),
      ]);

      setCompanies(companyData);
      setApplications(applicationData);
    } catch (err) {
      setError(err.message || 'Unable to load companies.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return companies;

    return companies.filter((company) =>
      [
        company.name,
        company.industry,
        company.location,
        company.website,
      ].some((value) => value?.toLowerCase().includes(query))
    );
  }, [companies, search]);

  const getCompanyApplications = (companyId) =>
    applications.filter((app) => app.company_id === companyId);

  const totalApplications = applications.length;

  const companiesWithApplications = companies.filter(
    (company) => getCompanyApplications(company.id).length > 0
  ).length;

  const industriesCount = new Set(
    companies.map((company) => company.industry?.trim()).filter(Boolean)
  ).size;

  const openCreateForm = () => {
    setEditingCompany(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name || '',
      website: company.website || '',
      industry: company.industry || '',
      location: company.location || '',
      description: company.description || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingCompany(null);
    setFormData(EMPTY_FORM);
    setFormError('');
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!formData.name.trim()) {
      setFormError('Company name is required.');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      website: formData.website.trim() || null,
      industry: formData.industry.trim() || null,
      location: formData.location.trim() || null,
      description: formData.description.trim() || null,
    };

    setSaving(true);

    try {
      if (editingCompany) {
        await companyService.updateCompany(editingCompany.id, payload);
      } else {
        await companyService.createCompany(payload);
      }

      setShowForm(false);
      setEditingCompany(null);
      setFormData(EMPTY_FORM);
      setFormError('');
      await fetchData();
    } catch (err) {
      setFormError(err.message || 'Unable to save company.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (company) => {
    const linkedApplications = getCompanyApplications(company.id);

    if (linkedApplications.length > 0) {
      window.alert(
        `Cannot delete ${company.name} because it has ${linkedApplications.length} linked application(s).`
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${company.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingCompanyId(company.id);
    setError('');

    try {
      await companyService.deleteCompany(company.id);

      if (selectedCompany?.id === company.id) {
        setSelectedCompany(null);
      }

      await fetchData();
    } catch (err) {
      setError(
        err.message || 'Unable to delete company. It may have linked applications.'
      );
    } finally {
      setDeletingCompanyId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return '—';

    return new Date(dateValue).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="companies-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Companies</h1>
          <p className="body-text">
            Manage employers and keep their job opportunities organized.
          </p>
        </div>

        <button
          type="button"
          className="cf-btn cf-btn-primary"
          onClick={openCreateForm}
        >
          + Add Company
        </button>
      </div>

      {/* Company overview */}
      <section className="stats-grid companies-stats">
        <div className="cf-card">
          <div className="table-heading">Total Companies</div>
          <div className="stat-value">{companies.length}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">With Applications</div>
          <div className="stat-value">{companiesWithApplications}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Total Applications</div>
          <div className="stat-value">{totalApplications}</div>
        </div>

        <div className="cf-card">
          <div className="table-heading">Industries</div>
          <div className="stat-value">{industriesCount}</div>
        </div>
      </section>

      {/* Add / Edit form */}
      {showForm && (
        <section className="cf-card company-form-section">
          <div className="cf-card-header">
            <div>
              <h2 className="section-heading">
                {editingCompany ? 'Edit Company' : 'Add New Company'}
              </h2>
              <p className="meta-text">
                {editingCompany
                  ? 'Update the company profile details.'
                  : 'Add an employer to your company directory.'}
              </p>
            </div>

            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={closeForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="company-form-grid">
              <div className="form-group">
                <label htmlFor="company-name">Company Name *</label>
                <input
                  id="company-name"
                  className="cf-input"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Google"
                  maxLength={200}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="company-website">Website</label>
                <input
                  id="company-website"
                  type="url"
                  className="cf-input"
                  name="website"
                  value={formData.website}
                  onChange={handleFormChange}
                  placeholder="https://example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="company-industry">Industry</label>
                <input
                  id="company-industry"
                  className="cf-input"
                  name="industry"
                  value={formData.industry}
                  onChange={handleFormChange}
                  placeholder="e.g. Information Technology"
                />
              </div>

              <div className="form-group">
                <label htmlFor="company-location">Location</label>
                <input
                  id="company-location"
                  className="cf-input"
                  name="location"
                  value={formData.location}
                  onChange={handleFormChange}
                  placeholder="e.g. Hyderabad, India"
                />
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="company-description">Description</label>
                <textarea
                  id="company-description"
                  className="cf-input"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Add company details or notes..."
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
                  : editingCompany
                    ? 'Update Company'
                    : 'Save Company'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Company directory */}
      <section className="cf-card">
        <div className="companies-toolbar">
          <div>
            <h2 className="section-heading">Company Directory</h2>
            <p className="meta-text">
              {filteredCompanies.length} of {companies.length} companies
            </p>
          </div>

          <input
            type="search"
            className="cf-input companies-search"
            placeholder="Search name, industry, location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading && (
          <p className="body-text">Loading companies...</p>
        )}

        {!loading && error && (
          <div className="auth-error companies-error">
            {error}
            <button
              type="button"
              className="cf-btn cf-btn-secondary"
              onClick={fetchData}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && companies.length === 0 && (
          <div className="companies-empty">
            <h3>No companies added yet</h3>
            <p className="body-text">
              Add your first company to start organizing your employers.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn-primary"
              onClick={openCreateForm}
            >
              Add Your First Company
            </button>
          </div>
        )}

        {!loading && !error && companies.length > 0 &&
          filteredCompanies.length === 0 && (
            <div className="companies-empty">
              <h3>No matching companies</h3>
              <p className="body-text">
                Try another company name, industry, or location.
              </p>
              <button
                type="button"
                className="cf-btn cf-btn-secondary"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            </div>
          )}

        {!loading && !error && filteredCompanies.length > 0 && (
          <div className="table-wrapper">
            <table className="cf-table companies-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Industry</th>
                  <th>Location</th>
                  <th>Applications</th>
                  <th>Added</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCompanies.map((company) => {
                  const linkedApplications = getCompanyApplications(company.id);
                  const isDeleting = deletingCompanyId === company.id;

                  return (
                    <tr key={company.id}>
                      <td>
                        <div className="company-name-cell">
                          <strong>{company.name}</strong>
                          {company.website && (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="company-website-link"
                            >
                              Visit website
                            </a>
                          )}
                        </div>
                      </td>

                      <td>{company.industry || '—'}</td>
                      <td>{company.location || '—'}</td>

                      <td>
                        <span className="company-application-count">
                          {linkedApplications.length}
                        </span>
                      </td>

                      <td>{formatDate(company.created_at)}</td>

                      <td>
                        <div className="company-actions">
                          <button
                            type="button"
                            className="cf-btn cf-btn-secondary"
                            onClick={() => setSelectedCompany(company)}
                          >
                            View
                          </button>

                          <button
                            type="button"
                            className="cf-btn cf-btn-secondary"
                            onClick={() => openEditForm(company)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="cf-btn cf-btn-danger"
                            onClick={() => handleDelete(company)}
                            disabled={isDeleting}
                            title={
                              linkedApplications.length > 0
                                ? 'This company has linked applications'
                                : 'Delete company'
                            }
                          >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Company detail dialog */}
      {selectedCompany && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCompany(null);
            }
          }}
        >
          <section
            className="cf-card company-modal company-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-detail-title"
          >
            <div className="cf-card-header">
              <div>
                <h2 id="company-detail-title" className="section-heading">
                  {selectedCompany.name}
                </h2>
                <p className="meta-text">Company profile and applications</p>
              </div>

              <button
                type="button"
                className="cf-btn cf-btn-secondary"
                onClick={() => setSelectedCompany(null)}
              >
                Close
              </button>
            </div>

            <div className="company-detail-grid">
              <div>
                <span className="meta-text">Industry</span>
                <strong>{selectedCompany.industry || 'Not provided'}</strong>
              </div>

              <div>
                <span className="meta-text">Location</span>
                <strong>{selectedCompany.location || 'Not provided'}</strong>
              </div>

              <div>
                <span className="meta-text">Website</span>
                {selectedCompany.website ? (
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {selectedCompany.website}
                  </a>
                ) : (
                  <strong>Not provided</strong>
                )}
              </div>

              <div>
                <span className="meta-text">Date Added</span>
                <strong>{formatDate(selectedCompany.created_at)}</strong>
              </div>
            </div>

            {selectedCompany.description && (
              <div className="company-description">
                <h3>Description</h3>
                <p className="body-text">{selectedCompany.description}</p>
              </div>
            )}

            <div className="company-linked-applications">
              <h3 className="section-heading">
                Linked Applications (
                {getCompanyApplications(selectedCompany.id).length})
              </h3>

              {getCompanyApplications(selectedCompany.id).length === 0 ? (
                <p className="body-text">
                  No applications are linked to this company yet.
                </p>
              ) : (
                <div className="company-linked-list">
                  {getCompanyApplications(selectedCompany.id).map((app) => (
                    <div className="company-linked-item" key={app.id}>
                      <div>
                        <strong>{app.job_title}</strong>
                        <span className="meta-text">
                          Applied {formatDate(app.application_date)}
                        </span>
                      </div>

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
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="company-detail-actions">
              <button
                type="button"
                className="cf-btn cf-btn-secondary"
                onClick={() => {
                  setSelectedCompany(null);
                  openEditForm(selectedCompany);
                }}
              >
                Edit Company
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
