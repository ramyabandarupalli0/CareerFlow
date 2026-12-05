import apiClient from './api';

const taskService = {
  async getTasks() {
    const response = await apiClient.get('/api/tasks/');
    return response.data;
  },

  async getTaskById(id) {
    const response = await apiClient.get(`/api/tasks/${id}`);
    return response.data;
  },

  async createTask(taskData) {
    const response = await apiClient.post('/api/tasks/', taskData);
    return response.data;
  },

  async updateTask(id, taskData) {
    const response = await apiClient.patch(`/api/tasks/${id}`, taskData);
    return response.data;
  },

  async deleteTask(id) {
    await apiClient.delete(`/api/tasks/${id}`);
  },
};

export default taskService;
