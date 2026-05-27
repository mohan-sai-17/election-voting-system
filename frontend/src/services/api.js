import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('evs_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post('/auth/register', data).then(r => r.data),
  login:    (data) => API.post('/auth/login',    data).then(r => r.data),
};

// ─── Voters ───────────────────────────────────────────────────────────────
export const voterAPI = {
  register: (formData) => API.post('/voters', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data),
  getAll:    ()       => API.get('/voters').then(r => r.data),
  verify:    (id)     => API.get(`/voters/verify/${id}`).then(r => r.data),
};

// ─── Elections ────────────────────────────────────────────────────────────
export const electionAPI = {
  create:  (data) => API.post('/elections',       data).then(r => r.data),
  getAll:  ()     => API.get('/elections').then(r => r.data),
  getById: (id)   => API.get(`/elections/${id}`).then(r => r.data),
  update:  (id, data) => API.put(`/elections/${id}`, data).then(r => r.data),
};

// ─── Contestants ──────────────────────────────────────────────────────────
export const contestantAPI = {
  add:          (formData) => API.post('/contestants', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data),
  getByElection: (electionId) => API.get(`/contestants?election=${electionId}`).then(r => r.data),
};

// ─── Votes ────────────────────────────────────────────────────────────────
export const voteAPI = {
  cast:       (data) => API.post('/votes', data).then(r => r.data),
  getResults: (electionId) => API.get(`/votes/results/${electionId}`).then(r => r.data),
};

export default API;
