import { createSlice } from '@reduxjs/toolkit';
import { fetchTeams, fetchTeam } from '../action/teams.action';

const initialState = {
  list: [],            // [{ _id, name, logoUrl, status, playerCount, isMember? }]
  listLoaded: false,
  listLoading: false,
  detail: null,        // one team with its populated squad
  detailLoading: false,
};

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    clearTeamDetail: (s) => { s.detail = null; },
  },
  extraReducers: (b) => {
    b
      .addCase(fetchTeams.pending, (s) => { s.listLoading = true; })
      .addCase(fetchTeams.fulfilled, (s, a) => { s.listLoading = false; s.listLoaded = true; s.list = a.payload.data?.items || []; })
      .addCase(fetchTeams.rejected, (s) => { s.listLoading = false; s.listLoaded = true; })

      .addCase(fetchTeam.pending, (s) => { s.detailLoading = true; })
      .addCase(fetchTeam.fulfilled, (s, a) => { s.detailLoading = false; s.detail = a.payload.data; })
      .addCase(fetchTeam.rejected, (s) => { s.detailLoading = false; s.detail = null; });
  },
});

export const { clearTeamDetail } = teamsSlice.actions;
export default teamsSlice.reducer;