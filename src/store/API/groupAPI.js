import axiosInstance from '../../api/axiosInstance';

const data = (res) => res.data;

/* ---------------- player ---------------- */
export const myGroupRequest = () => axiosInstance.get('/groups/mine').then(data);
export const directoryRequest = (params) => axiosInstance.get('/groups/directory', { params }).then(data);
export const sendGroupRequest = (payload) => axiosInstance.post('/groups/requests', payload).then(data); // { ownerId, message? }
export const myGroupRequestsRequest = () => axiosInstance.get('/groups/requests/mine').then(data);
export const cancelGroupRequest = (id) => axiosInstance.patch(`/groups/requests/${id}/cancel`).then(data);
export const leaveGroupRequest = () => axiosInstance.post('/groups/leave').then(data);
export const myInvitesRequest = (params) => axiosInstance.get('/groups/invites/mine', { params }).then(data);
export const acceptInviteRequest = (id) => axiosInstance.patch(`/groups/invites/${id}/accept`).then(data);
export const declineInviteRequest = (id) => axiosInstance.patch(`/groups/invites/${id}/decline`).then(data);

/* ---------------- captain / organizer ---------------- */
export const membersRequest = (params) => axiosInstance.get('/groups/members', { params }).then(data);
export const removeMemberRequest = (playerId) => axiosInstance.delete(`/groups/members/${playerId}`).then(data);
export const outsidersRequest = (params) => axiosInstance.get('/groups/outsiders', { params }).then(data);
export const incomingRequestsRequest = (params) => axiosInstance.get('/groups/requests/incoming', { params }).then(data);
export const approveRequestRequest = (id) => axiosInstance.patch(`/groups/requests/${id}/approve`).then(data);
export const rejectRequestRequest = (id) => axiosInstance.patch(`/groups/requests/${id}/reject`).then(data);
export const sendInviteRequest = (payload) => axiosInstance.post('/groups/invites', payload).then(data); // { playerId, message? }
export const sentInvitesRequest = (params) => axiosInstance.get('/groups/invites/sent', { params }).then(data);
export const cancelInviteRequest = (id) => axiosInstance.patch(`/groups/invites/${id}/cancel`).then(data);