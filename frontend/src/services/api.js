import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Attach JWT token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sonicpulse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const loginUser = (payload) => api.post('/auth/login', payload).then((r) => r.data);
export const registerUser = (payload) => api.post('/auth/register', payload).then((r) => r.data);
export const getMe = () => api.get('/auth/me').then((r) => r.data);

// Songs
export const getSongs = (params = {}) => api.get('/songs', { params }).then((r) => r.data);

// Smart Music Discovery
export const getRecommendations = (params = {}) =>
  api.get('/discover/recommendations', { params }).then((r) => r.data);
export const sendRecommendationFeedback = (payload) =>
  api.post('/discover/feedback', payload).then((r) => r.data);

// Playlists
export const getPlaylists = (params = {}) => api.get('/playlists', { params }).then((r) => r.data);
export const createPlaylist = (payload) => api.post('/playlists', payload).then((r) => r.data);
export const updatePlaylist = (id, payload) =>
  api.put(`/playlists/${id}`, payload).then((r) => r.data);
export const deletePlaylist = (id) => api.delete(`/playlists/${id}`).then((r) => r.data);

// Library
export const getLibrary = () => api.get('/library').then((r) => r.data);
export const saveToLibrary = (payload) => api.post('/library', payload).then((r) => r.data);
export const removeFromLibrary = (id) => api.delete(`/library/${id}`).then((r) => r.data);

// Listening Stats & History
export const getStats = () => api.get('/stats').then((r) => r.data);
export const getHistory = (params = {}) => api.get('/history', { params }).then((r) => r.data);
export const recordHistory = (songId, durationListened) =>
  api.post('/history', { songId, durationListened }).then((r) => r.data);

// Listening Moments
export const getMoments = () => api.get('/moments').then((r) => r.data);
export const createMoment = (payload) => api.post('/moments', payload).then((r) => r.data);
export const deleteMoment = (id) => api.delete(`/moments/${id}`).then((r) => r.data);

// Listening Rooms
export const createRoom = (payload) => api.post('/rooms', payload).then((r) => r.data);
export const getRoom = (roomCode) => api.get(`/rooms/${roomCode}`).then((r) => r.data);
export const joinRoom = (roomCode) => api.post(`/rooms/${roomCode}/join`).then((r) => r.data);
export const addRoomSong = (roomCode, songId) =>
  api.post(`/rooms/${roomCode}/queue`, { songId }).then((r) => r.data);
export const voteRoomSong = (roomCode, songId) =>
  api.post(`/rooms/${roomCode}/vote`, { songId }).then((r) => r.data);
export const updateRoomPlayback = (roomCode, payload) =>
  api.put(`/rooms/${roomCode}/playback`, payload).then((r) => r.data);

// Preferences
export const getPreferences = () => api.get('/preferences').then((r) => r.data);
export const updatePreferences = (payload) => api.put('/preferences', payload).then((r) => r.data);

export default api;
