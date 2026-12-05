import apiClient from './api';

const companyService = {
  async getCompanies() {
    const response = await apiClient.get('/api/companies');
    return response.data;
  },

  async getCompanyById(id) {
    const response = await apiClient.get(`/api/companies/${id}`);
    return response.data;
  },

  async createCompany(companyData) {
    const response = await apiClient.post('/api/companies', companyData);
    return response.data;
  },

  async updateCompany(id, companyData) {
    const response = await apiClient.patch(
      `/api/companies/${id}`,
      companyData
    );
    return response.data;
  },

  async deleteCompany(id) {
    await apiClient.delete(`/api/companies/${id}`);
  },
};

export default companyService;
