import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../API/teamsAPI';

const make = (type, call, fallback) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || fallback);
    }
  });

export const fetchTeams = make('teams/list', api.teamsRequest, 'Failed to load teams');
export const fetchTeam = make('teams/detail', api.teamRequest, 'Failed to load the team');
export const createTeam = make('teams/create', api.createTeamRequest, 'Failed to create the team');
export const updateTeam = make('teams/update', api.updateTeamRequest, 'Failed to update the team');
export const setSquad = make('teams/setSquad', api.setSquadRequest, 'Failed to save the squad');
export const deleteTeam = make('teams/delete', api.deleteTeamRequest, 'Failed to delete the team');