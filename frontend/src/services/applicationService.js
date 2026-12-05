import apiClient from './api';

const applicationService = {
  async getApplications(params = {}) {
    const response = await apiClient.get('/api/applications/', {
      params,
    });
    return response.data;
  },

  async getApplicationById(id) {
    const response = await apiClient.get(`/api/applications/${id}`);
    return response.data;
  },

  async createApplication(applicationData) {
    const response = await apiClient.post(
      '/api/applications',
      applicationData
    );
    return response.data;
  },

  async updateApplication(id, applicationData) {
    const response = await apiClient.patch(
      `/api/applications/${id}`,
      applicationData
    );
    return response.data;
  },

  async deleteApplication(id) {
    await apiClient.delete(`/api/applications/${id}`);
  },
};

export default applicationService;
