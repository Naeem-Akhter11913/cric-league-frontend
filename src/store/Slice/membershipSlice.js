// import { createSlice } from '@reduxjs/toolkit';
// import {
//   browseTeams, fetchTeamDetail, fetchMyRequests, fetchIncomingRequests,
//   fetchMyInvites,
//   fetchSentInvites,
// } from '../action/membership.action';

// const initialState = {
//   browse: { items: [], total: 0, page: 1, limit: 12 }, // GET /teams
//   browseLoading: false,
//   myInvites:[],
//   sentInvites:[],
//   myRequests: [],                                       // player's own join requests
//   requestsLoading: false,
//   teamDetail: null,                                     // one team with its roster
//   detailLoading: false,
//   incoming: [],                                         // captain: requests for my team
//   incomingLoading: false,
// };

// const membershipSlice = createSlice({
//   name: 'membership',
//   initialState,
//   reducers: {
//     clearTeamDetail: (state) => { state.teamDetail = null; },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(browseTeams.pending, (s) => { s.browseLoading = true; })
//       .addCase(browseTeams.fulfilled, (s, a) => { s.browseLoading = false; s.browse = a.payload.data; })
//       .addCase(browseTeams.rejected, (s) => { s.browseLoading = false; })

//       .addCase(fetchMyRequests.pending, (s) => { s.requestsLoading = true; })
//       .addCase(fetchMyRequests.fulfilled, (s, a) => { s.requestsLoading = false; s.myRequests = a.payload.data || []; })
//       .addCase(fetchMyRequests.rejected, (s) => { s.requestsLoading = false; })

//       .addCase(fetchTeamDetail.pending, (s) => { s.detailLoading = true; })
//       .addCase(fetchTeamDetail.fulfilled, (s, a) => { s.detailLoading = false; s.teamDetail = a.payload.data; })
//       .addCase(fetchTeamDetail.rejected, (s) => { s.detailLoading = false; s.teamDetail = null; })
      
      
//       .addCase(fetchMyInvites.pending, (s) => { s.detailLoading = true; })
//       .addCase(fetchMyInvites.fulfilled, (s, a) => { s.detailLoading = false; s.myInvites = a.payload.data;
//       })
//       .addCase(fetchMyInvites.rejected, (s) => { s.detailLoading = false; s.teamDetail = null; })


//       .addCase(fetchSentInvites.pending, (s) => { s.detailLoading = true; })
//       .addCase(fetchSentInvites.fulfilled, (s, a) => { s.detailLoading = false; s.sentInvites = a.payload.data;
//       })
//       .addCase(fetchSentInvites.rejected, (s) => { s.detailLoading = false; s.teamDetail = null; })

//       .addCase(fetchIncomingRequests.pending, (s) => { s.incomingLoading = true; })
//       .addCase(fetchIncomingRequests.fulfilled, (s, a) => { s.incomingLoading = false; s.incoming = a.payload.data || []; })
//       .addCase(fetchIncomingRequests.rejected, (s) => { s.incomingLoading = false; });
//   },
// });

// export const { clearTeamDetail } = membershipSlice.actions;
// export default membershipSlice.reducer;
