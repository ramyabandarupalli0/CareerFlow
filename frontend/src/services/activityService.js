import apiClient from './api';

const activityService = {
  async getActivities() {
    const response = await apiClient.get('/api/activities/');
    return response.data;
  },
};

export default activityService;
