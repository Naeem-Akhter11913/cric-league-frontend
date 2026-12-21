import axiosInstance from '../../api/axiosInstance';

const data = (res) => res.data;

/* ---------- my team ---------- */
export const createTeamRequest = (payload) => axiosInstance.post('/teams', payload).then(data);     // { name, logoUrl? }
export const myTeamRequest = () => axiosInstance.get('/teams/me').then(data);
export const updateMyTeamRequest = (payload) => axiosInstance.patch('/teams/me', payload).then(data);
export const deleteMyTeamRequest = () => axiosInstance.delete('/teams/me').then(data);

/* ---------- scouting ---------- */
export const freeAgentsRequest = (params) => axiosInstance.get('/players', { params: { available: true, ...params } }).then(data);

/* ---------- tournaments ---------- */
export const tournamentsRequest = (params) => axiosInstance.get('/tournaments', { params }).then(data);
export const registerTeamRequest = ({ tournamentId, players }) =>
  axiosInstance.post(`/tournaments/${tournamentId}/register`, { players }).then(data);
export const withdrawTeamRequest = ({ tournamentId }) =>
  axiosInstance.delete(`/tournaments/${tournamentId}/register`).then(data);
export const myRegistrationsRequest = () => axiosInstance.get('/tournaments/my-registrations').then(data);
