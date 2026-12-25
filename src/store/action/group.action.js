import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../API/groupAPI';

// Every thunk rejects with a plain message string:  await dispatch(x()).unwrap()  +  toast.error(errMsg(e))
const make = (type, call, fallback) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || fallback);
    }
  });

/* player */
export const fetchMyGroup = make('group/mine', api.myGroupRequest, 'Failed to load your group');
export const fetchDirectory = make('group/directory', api.directoryRequest, 'Failed to load groups');
export const requestToJoin = make('group/requestToJoin', api.sendGroupRequest, 'Failed to send request');
export const fetchMyRequests = make('group/myRequests', api.myGroupRequestsRequest, 'Failed to load your requests');
export const cancelMyRequest = make('group/cancelMyRequest', api.cancelGroupRequest, 'Failed to cancel request');
export const leaveGroup = make('group/leave', api.leaveGroupRequest, 'Failed to leave the group');
export const fetchMyInvites = make('group/myInvites', api.myInvitesRequest, 'Failed to load invitations');
export const acceptInvite = make('group/acceptInvite', api.acceptInviteRequest, 'Failed to accept invitation');
export const declineInvite = make('group/declineInvite', api.declineInviteRequest, 'Failed to decline invitation');

/* captain / organizer */
export const fetchMembers = make('group/members', api.membersRequest, 'Failed to load players');
export const removeMember = make('group/removeMember', api.removeMemberRequest, 'Failed to remove player');
export const fetchOutsiders = make('group/outsiders', api.outsidersRequest, 'Failed to load players');
export const fetchIncoming = make('group/incoming', api.incomingRequestsRequest, 'Failed to load requests');
export const approveRequest = make('group/approve', api.approveRequestRequest, 'Failed to approve');
export const rejectRequest = make('group/reject', api.rejectRequestRequest, 'Failed to reject');
export const sendInvite = make('group/sendInvite', api.sendInviteRequest, 'Failed to send invitation');
export const fetchSentInvites = make('group/sentInvites', api.sentInvitesRequest, 'Failed to load invitations');
export const cancelInvite = make('group/cancelInvite', api.cancelInviteRequest, 'Failed to cancel invitation');