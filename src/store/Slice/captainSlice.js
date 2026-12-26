import { createSlice } from '@reduxjs/toolkit';
import {
  fetchMyTeam, createMyTeam, deleteMyTeam, fetchFreeAgents, fetchTournaments, fetchMyRegistrations,
} from '../action/captain.action';

const initialState = {
  myTeam: null,            // the captain's team with populated roster (null = no team yet)
  teamLoaded: false,       // true once GET /teams/me has answered (404 => myTeam stays null)
  teamLoading: false,
  players: { items: [], total: 0, page: 1, limit: 20 },
  playersLoading: false,
  tournaments: [],
  tournamentsPagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
  tournamentsLoading: false,
  registrations: [],
  registrationsLoading: false,
};

const captainSlice = createSlice({
  name: 'captain',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b
      .addCase(fetchMyTeam.pending, (s) => { s.teamLoading = true; })
      .addCase(fetchMyTeam.fulfilled, (s, a) => { s.teamLoading = false; s.teamLoaded = true; s.myTeam = a.payload.data; })
      .addCase(fetchMyTeam.rejected, (s) => { s.teamLoading = false; s.teamLoaded = true; s.myTeam = null; })

      .addCase(createMyTeam.fulfilled, (s, a) => { s.myTeam = a.payload.data; })
      .addCase(deleteMyTeam.fulfilled, (s) => { s.myTeam = null; })

      .addCase(fetchFreeAgents.pending, (s) => { s.playersLoading = true; })
      .addCase(fetchFreeAgents.fulfilled, (s, a) => { s.playersLoading = false; s.players = a.payload.data; })
      .addCase(fetchFreeAgents.rejected, (s) => { s.playersLoading = false; })

      .addCase(fetchTournaments.pending, (s) => { s.tournamentsLoading = true; })
      .addCase(fetchTournaments.fulfilled, (s, a) => {
        s.tournamentsLoading = false;
        s.tournaments = a.payload.data.tournaments || [];
        s.tournamentsPagination = a.payload.data.pagination || s.tournamentsPagination;
      })
      .addCase(fetchTournaments.rejected, (s) => { s.tournamentsLoading = false; })

      // .addCase(fetchTournaments.pending, (s) => { s.tournamentsLoading = true; })
      // .addCase(fetchTournaments.fulfilled, (s, a) => {
      //   s.tournamentsLoading = false;
      //   s.tournaments = a.payload.data.tournaments || [];
      //   s.tournamentsPagination = a.payload.data.pagination || s.tournamentsPagination;
      // })
      // .addCase(fetchTournaments.rejected, (s) => { s.tournamentsLoading = false; })

      .addCase(fetchMyRegistrations.pending, (s) => { s.registrationsLoading = true; })
      .addCase(fetchMyRegistrations.fulfilled, (s, a) => { s.registrationsLoading = false; s.registrations = a.payload.data || []; })
      .addCase(fetchMyRegistrations.rejected, (s) => { s.registrationsLoading = false; });
  },
});

export default captainSlice.reducer;
