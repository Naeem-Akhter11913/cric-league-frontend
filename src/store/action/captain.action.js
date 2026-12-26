import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../API/captainAPI';

// every thunk rejects with a plain message string: use  await dispatch(x()).unwrap()  + toast.error(msg)
export { errMsg } from '../../utils/errMsg';
const make = (type, call, fallback) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (err) {
      return rejectWithValue({ message: err.response?.data?.message || fallback, status: err.response?.status });
    }
  });

export const fetchMyTeam = make('captain/myTeam', api.myTeamRequest, 'Failed to load your team');
export const createMyTeam = make('captain/createTeam', api.createTeamRequest, 'Failed to create team');
export const updateMyTeam = make('captain/updateTeam', api.updateMyTeamRequest, 'Failed to update team');
export const deleteMyTeam = make('captain/deleteTeam', api.deleteMyTeamRequest, 'Failed to delete team');

export const fetchFreeAgents = make('captain/freeAgents', api.freeAgentsRequest, 'Failed to load players');

// export const fetchTournaments = make('captain/tournaments', api.tournamentsRequest, 'Failed to load tournaments');
// export const registerTeam = make('captain/register', api.registerTeamRequest, 'Failed to register');
// export const withdrawTeam = make('captain/withdraw', api.withdrawTeamRequest, 'Failed to withdraw');
// export const fetchMyRegistrations = make('captain/registrations', api.myRegistrationsRequest, 'Failed to load registrations');

// small helper for components:  catch (e) { toast.error(errMsg(e)) }
// export const errMsg = (e, fallback = 'Something went wrong') => (typeof e === 'string' ? e : e?.message || fallback);


export const fetchTournaments = make('captain/tournaments', api.tournamentsRequest, 'Failed to load tournaments');
export const registerTeam = make('captain/register', api.registerTeamRequest, 'Failed to register the team');
export const withdrawTeam = make('captain/withdraw', api.withdrawTeamRequest, 'Failed to withdraw');
export const fetchMyRegistrations = make('captain/registrations', api.myRegistrationsRequest, 'Failed to load registrations');