import apiClient from './api';

const interviewService = {
  async getInterviews() {
    const response = await apiClient.get('/api/interviews/');
    return response.data;
  },

  async getInterviewById(id) {
    const response = await apiClient.get(`/api/interviews/${id}`);
    return response.data;
  },

  async createInterview(interviewData) {
    const response = await apiClient.post(
      '/api/interviews/',
      interviewData
    );
    return response.data;
  },

  async updateInterview(id, interviewData) {
    const response = await apiClient.patch(
      `/api/interviews/${id}`,
      interviewData
    );
    return response.data;
  },

  async deleteInterview(id) {
    await apiClient.delete(`/api/interviews/${id}`);
  },
};

export default interviewService;
