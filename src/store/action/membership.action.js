// import { createAsyncThunk } from '@reduxjs/toolkit';
// import * as api from '../API/membershipAPI';

// // Every thunk rejects with a plain message string (use  await dispatch(x()).unwrap()  and toast.error(msg)).
// const make = (type, call, fallback) =>
//   createAsyncThunk(type, async (arg, { rejectWithValue }) => {
//     try {
//       return await call(arg);
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || fallback);
//     }
//   });

// /* player */
// export const browseTeams = make('membership/browseTeams', api.browseTeamsRequest, 'Failed to load teams');
// export const fetchTeamDetail = make('membership/teamDetail', api.teamDetailRequest, 'Failed to load team');
// export const sendJoinRequest = make('membership/send', api.sendJoinRequest, 'Failed to send request');
// export const fetchMyRequests = make('membership/mine', api.myRequestsRequest, 'Failed to load your requests');
// export const cancelJoinRequest = make('membership/cancel', api.cancelJoinRequest, 'Failed to cancel request');
// export const leaveTeam = make('membership/leave', api.leaveTeamRequest, 'Failed to leave team');

// /* player: invitations */
// export const fetchMyInvites = make('membership/myInvites', api.myInvitesRequest, 'Failed to load invitations');
// export const acceptInvite = make('membership/acceptInvite', api.acceptInviteRequest, 'Failed to accept invitation');
// export const declineInvite = make('membership/declineInvite', api.declineInviteRequest, 'Failed to decline invitation');

// /* captain */
// export const fetchIncomingRequests = make('membership/incoming', api.incomingRequestsRequest, 'Failed to load requests');
// export const approveJoinRequest = make('membership/approve', api.approveJoinRequest, 'Failed to approve');
// export const rejectJoinRequest = make('membership/reject', api.rejectJoinRequest, 'Failed to reject');
// export const removeTeamPlayer = make('membership/removePlayer', api.removeTeamPlayerRequest, 'Failed to remove player');

// /* captain: invitations */
// export const sendInvite = make('membership/sendInvite', api.sendInviteRequest, 'Failed to send invitation');
// export const fetchSentInvites = make('membership/sentInvites', api.sentInvitesRequest, 'Failed to load invitations');
// export const cancelInvite = make('membership/cancelInvite', api.cancelInviteRequest, 'Failed to cancel invitation');
