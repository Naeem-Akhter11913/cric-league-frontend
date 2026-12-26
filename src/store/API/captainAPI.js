import axiosInstance from '../../api/axiosInstance';

const data = (res) => res.data;



/* ---------- my team ---------- */
export const createTeamRequest = (payload) => axiosInstance.post('/teams', payload).then(data);     // { name, logoUrl? }
export const myTeamRequest = () => axiosInstance.get('/teams/me').then(data);
export const updateMyTeamRequest = (payload) => axiosInstance.patch('/teams/me', payload).then(data);
export const deleteMyTeamRequest = () => axiosInstance.delete('/teams/me').then(data);

/* ---------- scouting ---------- */
export const freeAgentsRequest = (params) => axiosInstance.get('/players', { params: { available: true, ...params } }).then(data);


export const tournamentsRequest = (params) => axiosInstance.get('/tournaments', { params }).then(data);
export const registerTeamRequest = ({ tournamentId, teamId, players }) =>
  axiosInstance.post(`/tournaments/${tournamentId}/register`, { teamId, players }).then(data);
export const withdrawTeamRequest = ({ tournamentId, teamId }) =>
  axiosInstance.delete(`/tournaments/${tournamentId}/register`, { params: { teamId } }).then(data);
export const myRegistrationsRequest = () => axiosInstance.get('/tournaments/my-registrations').then(data);
