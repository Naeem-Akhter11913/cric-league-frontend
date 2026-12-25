// import axiosInstance from '../../api/axiosInstance';

// const data = (res) => res.data;

// /* ---------- shared / player ---------- */
// export const browseTeamsRequest = (params) => axiosInstance.get('/teams', { params }).then(data);
// export const teamDetailRequest = (id) => axiosInstance.get(`/teams/${id}`).then(data);
// export const sendJoinRequest = (payload) => axiosInstance.post('/membership/requests', payload).then(data); // { teamId, message? }
// export const myRequestsRequest = () => axiosInstance.get('/membership/requests/mine').then(data);
// export const cancelJoinRequest = (id) => axiosInstance.patch(`/membership/requests/${id}/cancel`).then(data);
// export const leaveTeamRequest = () => axiosInstance.post('/membership/leave').then(data);

// /* ---------- captain: requests from players ---------- */
// export const incomingRequestsRequest = (params) => axiosInstance.get('/membership/requests/incoming', { params }).then(data);
// export const approveJoinRequest = (id) => axiosInstance.patch(`/membership/requests/${id}/approve`).then(data);
// export const rejectJoinRequest = (id) => axiosInstance.patch(`/membership/requests/${id}/reject`).then(data);
// export const removeTeamPlayerRequest = (playerId) => axiosInstance.delete(`/membership/players/${playerId}`).then(data);

// /* ---------- captain: invite a free agent ---------- */
// export const sendInviteRequest = (payload) => axiosInstance.post('/membership/invites', payload).then(data); // { playerId, message? }
// export const sentInvitesRequest = (params) => axiosInstance.get('/membership/invites/sent', { params }).then(data);
// export const cancelInviteRequest = (id) => axiosInstance.patch(`/membership/invites/${id}/cancel`).then(data);

// /* ---------- player: answer invitations ---------- */
// export const myInvitesRequest = (params) => axiosInstance.get('/membership/invites/mine', { params }).then(data);
// export const acceptInviteRequest = (id) => axiosInstance.patch(`/membership/invites/${id}/accept`).then(data);
// export const declineInviteRequest = (id) => axiosInstance.patch(`/membership/invites/${id}/decline`).then(data);