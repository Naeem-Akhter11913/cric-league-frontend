import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../API/membershipAPI';

// Small helper so every thunk rejects with a plain message string
// (components do:  await dispatch(thunk()).unwrap()  and toast.error(message) in catch).
const make = (type, call, fallback) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || fallback);
    }
  });

/* player */
export const browseTeams = make('membership/browseTeams', api.browseTeamsRequest, 'Failed to load teams');
export const fetchTeamDetail = make('membership/teamDetail', api.teamDetailRequest, 'Failed to load team');
export const sendJoinRequest = make('membership/send', api.sendJoinRequest, 'Failed to send request');
export const fetchMyRequests = make('membership/mine', api.myRequestsRequest, 'Failed to load your requests');
export const cancelJoinRequest = make('membership/cancel', api.cancelJoinRequest, 'Failed to cancel request');
export const leaveTeam = make('membership/leave', api.leaveTeamRequest, 'Failed to leave team');

/* captain */
export const fetchIncomingRequests = make('membership/incoming', api.incomingRequestsRequest, 'Failed to load requests');
export const approveJoinRequest = make('membership/approve', api.approveJoinRequest, 'Failed to approve');
export const rejectJoinRequest = make('membership/reject', api.rejectJoinRequest, 'Failed to reject');
export const removeTeamPlayer = make('membership/removePlayer', api.removeTeamPlayerRequest, 'Failed to remove player');
