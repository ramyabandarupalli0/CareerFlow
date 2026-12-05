import apiClient from './api';

const analyticsService = {
  async getAnalyticsSummary() {
    const response = await apiClient.get('/api/analytics/summary');
    return response.data;
  },
};

export default analyticsService;
