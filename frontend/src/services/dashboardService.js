import apiClient from './api';

const dashboardService = {
  async getDashboardSummary() {
    const response = await apiClient.get('/api/dashboard/summary');
    return response.data;
  },
};

export default dashboardService;
