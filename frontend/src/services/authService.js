import apiClient from './api';

const authService = {
    async register(userData) {
        const response = await apiClient.post('/api/auth/register', userData);
        return response.data;
    },

    async login(credentials) {
        const response = await apiClient.post('/api/auth/login', credentials);
        const { access_token } = response.data;

        localStorage.setItem('access_token', access_token);

        return response.data;
    },

    async getCurrentUser() {
        const response = await apiClient.get('/api/auth/me');
        return response.data;
    },
    logout() {
        localStorage.removeItem('access_token');
    },
    async updateProfile(profileData){
        const response = await apiClient.patch('/api/auth/me',profileData);
        return response.data;
    },
    async requestPasswordReset(email) {
    const response = await apiClient.post('/api/auth/forgot-password', {
        email,
    });
    return response.data;
    },

    async resetPassword(resetData) {
    const response = await apiClient.post('/api/auth/reset-password', resetData);
    return response.data;
    },

};

export default authService;