import { api } from './api';

export const authService = {
  login: (email, password) => api.login(email, password),
  resetPassword: (email, oldPassword, newPassword) => api.resetPassword(email, oldPassword, newPassword),
};