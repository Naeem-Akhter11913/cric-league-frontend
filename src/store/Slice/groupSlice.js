import { createSlice } from '@reduxjs/toolkit';
import {
  fetchMyGroup, fetchDirectory, fetchMyRequests, fetchMyInvites,
  fetchMembers, fetchOutsiders, fetchIncoming, fetchSentInvites,
} from '../action/group.action';

const page = (limit) => ({ items: [], total: 0, page: 1, limit });

const initialState = {
  // player
  myGroup: null,            // { _id, name, role } or null (= outsider)
  myGroupLoaded: false,
  directory: page(12),      // captains / organizers (names + member count only)
  directoryLoading: false,
  myRequests: [],
  requestsLoading: false,
  myInvites: [],
  invitesLoading: false,
  // captain / organizer
  members: page(20),        // PAGE 1: internal players
  membersLoading: false,
  outsiders: page(20),      // PAGE 2: outside players
  outsidersLoading: false,
  incoming: [],             // join requests sent by players
  incomingLoading: false,
  sentInvites: [],
  sentLoading: false,
};

const groupSlice = createSlice({
  name: 'group',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b
      .addCase(fetchMyGroup.fulfilled, (s, a) => { s.myGroup = a.payload.data || null; s.myGroupLoaded = true; })
      .addCase(fetchMyGroup.rejected, (s) => { s.myGroupLoaded = true; })

      .addCase(fetchDirectory.pending, (s) => { s.directoryLoading = true; })
      .addCase(fetchDirectory.fulfilled, (s, a) => { s.directoryLoading = false; s.directory = a.payload.data; })
      .addCase(fetchDirectory.rejected, (s) => { s.directoryLoading = false; })

      .addCase(fetchMyRequests.pending, (s) => { s.requestsLoading = true; })
      .addCase(fetchMyRequests.fulfilled, (s, a) => { s.requestsLoading = false; s.myRequests = a.payload.data || []; })
      .addCase(fetchMyRequests.rejected, (s) => { s.requestsLoading = false; })

      .addCase(fetchMyInvites.pending, (s) => { s.invitesLoading = true; })
      .addCase(fetchMyInvites.fulfilled, (s, a) => { s.invitesLoading = false; s.myInvites = a.payload.data || []; })
      .addCase(fetchMyInvites.rejected, (s) => { s.invitesLoading = false; })

      .addCase(fetchMembers.pending, (s) => { s.membersLoading = true; })
      .addCase(fetchMembers.fulfilled, (s, a) => { s.membersLoading = false; s.members = a.payload.data; })
      .addCase(fetchMembers.rejected, (s) => { s.membersLoading = false; })

      .addCase(fetchOutsiders.pending, (s) => { s.outsidersLoading = true; })
      .addCase(fetchOutsiders.fulfilled, (s, a) => { s.outsidersLoading = false; s.outsiders = a.payload.data; })
      .addCase(fetchOutsiders.rejected, (s) => { s.outsidersLoading = false; })

      .addCase(fetchIncoming.pending, (s) => { s.incomingLoading = true; })
      .addCase(fetchIncoming.fulfilled, (s, a) => { s.incomingLoading = false; s.incoming = a.payload.data || []; })
      .addCase(fetchIncoming.rejected, (s) => { s.incomingLoading = false; })

      .addCase(fetchSentInvites.pending, (s) => { s.sentLoading = true; })
      .addCase(fetchSentInvites.fulfilled, (s, a) => { s.sentLoading = false; s.sentInvites = a.payload.data || []; })
      .addCase(fetchSentInvites.rejected, (s) => { s.sentLoading = false; });
  },
});

export default groupSlice.reducer;