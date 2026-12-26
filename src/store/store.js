import { configureStore } from '@reduxjs/toolkit';
import authReducer from './Slice/authSlice';
import playerSlice from './Slice/playerSlice';
import teamSlice from './Slice/teamSlice';
import organizerSlice from './Slice/organizerSlice';
import venueSlice from './Slice/venueSlice';
import tournamentsSlice from './Slice/tournamentSlice';
import playingXIReducer from './Slice/playingXISlice';
import matchesReducer from './Slice/matchSlice';
import scorerReducer from './Slice/scorerSlice';
import pointTableSlice from './Slice/pointTableSlice';
import statisticsReducer from "./Slice/statisticsSlice";
// import membershipReducer from './Slice/membershipSlice';
import teamsReducer from './Slice/teamsSlice';
import captainReducer from './Slice/captainSlice';
import groupReducer from './Slice/groupSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    players: playerSlice,
    team: teamSlice,
    organizer: organizerSlice,
    venue: venueSlice,
    tournaments: tournamentsSlice,
    playingXI: playingXIReducer,
    match: matchesReducer,
    scorer: scorerReducer,
    pointTable: pointTableSlice,
    statistics: statisticsReducer,
    // membership: membershipReducer,
    teams: teamsReducer,
    captain: captainReducer,
    group: groupReducer,
  },
});
