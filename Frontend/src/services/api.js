import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

// Dashboard
export const fetchDashboardStats = () => api.get('/dashboard/stats').then(r => r.data);

// Access Logs
export const fetchAccessLogs = (params = {}) =>
  api.get('/access-logs', { params }).then(r => r.data);

// Violations
export const fetchViolations = (params = {}) =>
  api.get('/violations', { params }).then(r => r.data);

export const resolveViolation = (violationId) =>
  api.post(`/violations/${violationId}/resolve`).then(r => r.data);

// Analytics
export const fetchAnalyticsTrends = () =>
  api.get('/analytics/trends').then(r => r.data);

// SQL Queries
export const runSqlQuery = (queryType) =>
  api.post('/sql-query', { query_type: queryType }).then(r => r.data);

// User Risk Assessment
export const fetchUserRiskAssessment = (userId) =>
  api.get(`/users/${userId}/risk-assessment`).then(r => r.data);

// Seed sample data
export const generateSampleData = () =>
  api.post('/generate-sample-data').then(r => r.data);
