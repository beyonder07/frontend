import axios from 'axios';
import type {
  User,
  Problem,
  Submission,
  SubmissionRequest,
  AuthRequest,
  AuthResponse,
  UserDashboard,
  ResultDTO
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const BYPASS_AUTH = (import.meta as any).env?.VITE_BYPASS_AUTH === 'true';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token (skipped if BYPASS_AUTH)
api.interceptors.request.use(
  (config) => {
    if (!BYPASS_AUTH) {
      const token = localStorage.getItem('token');
      if (token) {
        (config.headers as any).Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors (no redirect if BYPASS_AUTH)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!BYPASS_AUTH && error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials: AuthRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },
  register: async (user: { username: string; email: string; password: string }): Promise<User> => {
    const response = await api.post<User>('/user/register', user);
    return response.data;
  },
};

// Problem API
export const problemAPI = {
  getAll: async (): Promise<Problem[]> => {
    const response = await api.get<Problem[]>('/problems');
    return response.data;
  },
  getById: async (id: string): Promise<Problem> => {
    const response = await api.get<Problem>(`/problems/${id}`);
    return response.data;
  },
  create: async (problem: Partial<Problem>): Promise<Problem> => {
    const response = await api.post<Problem>('/problems', problem);
    return response.data;
  },
  update: async (id: string, problem: Partial<Problem>): Promise<Problem> => {
    const response = await api.put<Problem>(`/problems/${id}`, problem);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/problems/${id}`);
  },
  addTestCases: async (id: string, testCases: Problem['testCases']): Promise<Problem> => {
    const response = await api.post<Problem>(`/problems/${id}/testcases`, testCases);
    return response.data;
  },
};

// Submission API
export const submissionAPI = {
  create: async (request: SubmissionRequest): Promise<Submission> => {
    const response = await api.post<Submission>('/submissions', request);
    return response.data;
  },
  getAll: async (): Promise<Submission[]> => {
    const response = await api.get<Submission[]>('/submissions');
    return response.data;
  },
  getById: async (id: string): Promise<Submission> => {
    const response = await api.get<Submission>(`/submissions/${id}`);
    return response.data;
  },
  getByUser: async (userId: string): Promise<Submission[]> => {
    const response = await api.get<Submission[]>(`/submissions/user/${userId}`);
    return response.data;
  },
  getByProblem: async (problemId: string): Promise<Submission[]> => {
    const response = await api.get<Submission[]>(`/submissions/problem/${problemId}`);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/submissions/${id}`);
  },
};

// User API
export const userAPI = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/user');
    return response.data;
  },
  getById: async (id: string): Promise<User> => {
    const response = await api.get<User>(`/user/${id}`);
    return response.data;
  },
  getDashboard: async (id: string): Promise<UserDashboard> => {
    const response = await api.get<UserDashboard>(`/user/${id}/dashboard`);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/user/${id}`);
  },
};

// Admin API
export const adminAPI = {
  promoteUser: async (userId: string): Promise<string> => {
    const response = await api.put<string>(`/admin/promote/${userId}`);
    return response.data;
  },
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/admin/users');
    return response.data;
  },
};

// Result API
export const resultAPI = {
  getBySubmission: async (submissionId: string): Promise<ResultDTO[]> => {
    const response = await api.get<ResultDTO[]>(`/results/submission/${submissionId}`);
    return response.data;
  },
};

export default api;

