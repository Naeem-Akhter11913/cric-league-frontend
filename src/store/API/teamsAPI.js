import axiosInstance from '../../api/axiosInstance';

const data = (res) => res.data;

// GET /teams -> only the teams I may see (owner: my teams, player: my group's teams)
export const teamsRequest = () => axiosInstance.get('/teams').then(data);
export const teamRequest = (id) => axiosInstance.get(`/teams/${id}`).then(data);              // with populated squad
export const createTeamRequest = (payload) => axiosInstance.post('/teams', payload).then(data); // { name, logoUrl?, players? }
export const updateTeamRequest = ({ id, ...body }) => axiosInstance.patch(`/teams/${id}`, body).then(data); // { name?, logoUrl?, status? }
export const setSquadRequest = ({ id, players }) => axiosInstance.put(`/teams/${id}/players`, { players }).then(data);
export const deleteTeamRequest = (id) => axiosInstance.delete(`/teams/${id}`).then(data);