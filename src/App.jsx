
// import { lazy, Suspense, useEffect, useRef } from 'react'
// import './App.css'
// import { Route, Routes } from 'react-router-dom'
// import { useAppDispatch } from './store/hooks'
// import { restoreSession } from './store/action/auth.action'

// import ProtectedRoute from './routes/ProtectedRoute'
// import RoleRoute from './routes/RoleRoute'
// import MatchScoring from './pages/MatchScoring'
// import DashboardHome from './pages/DashboardHome'

// // captain + organizer: their group of players
// import GroupMembers from './pages/group/GroupMembers'
// import GroupOutsiders from './pages/group/GroupOutsiders'
// import GroupRequests from './pages/group/GroupRequests'

// // player
// import PlayerProfile from './pages/player/PlayerProfile'
// import MyGroup from './pages/player/MyGroup'
// import PlayerTeams from './pages/player/PlayerTeams'
// import MyRequests from './pages/player/MyRequests'
// import MyInvites from './pages/player/MyInvites'


// // captain + organizer: teams (several per owner) and Playing XI
// import TeamsList from './pages/team/TeamsList'
// import TeamDetail from './pages/team/TeamDetail'
// import CaptainPlayingXI from './pages/captain/CaptainPlayingXI'


// // captain (these two are rebuilt in the next part)
// import MyRegistrations from './pages/captain/MyRegistrations'

// // player + captain
// import BrowseTournaments from './pages/captain/BrowseTournaments'

// const Landing = lazy(() => import('./pages/Landing'));
// const Tournaments = lazy(() => import('./pages/Tournaments'));
// // const TeamsPage = lazy(() => import('./pages/TeamsPage'));
// // const Players = lazy(() => import('./pages/Players'));
// const LiveScores = lazy(() => import('./pages/LiveScores'));
// const Rankings = lazy(() => import('./pages/Rankings'));
// const Blog = lazy(() => import('./pages/Blog'));
// const CricDashboardLayout = lazy(() => import('./pages/CricDashboardLayout'));
// // const OrgTeams = lazy(() => import('./pages/OrgTeams'));
// const Matches = lazy(() => import('./pages/Matches'));
// const OrgLiveScores = lazy(() => import('./pages/OrgLiveScores'));
// const OrgPointsTable = lazy(() => import('./pages/OrgPointsTable'));
// const OrgStatistics = lazy(() => import('./pages/OrgStatistics'));
// const OrgNotifications = lazy(() => import('./pages/OrgNotifications'));
// const OrgSettings = lazy(() => import('./pages/OrgSettings'));
// const OrgScorer = lazy(() => import('./pages/OrgScorer'));
// const OrgTournaments = lazy(() => import('./pages/OrgTournaments'));
// const OrgVenues = lazy(() => import('./pages/OrgVenues'));
// const MyMatches = lazy(() => import('./pages/team/MyMatches'));
// const Integration = lazy(() =>import('./pages/connection/Integration'));

// function App() {
//   const dispatch = useAppDispatch();
//   const calledRef = useRef(false);
//   useEffect(() => {
//     if (calledRef.current) return;
//     calledRef.current = true;
//     dispatch(restoreSession());
//   }, []);

//   return (
//     <Suspense fallback={
//       <div className="min-h-screen flex items-center justify-center bg-slate-900">
//         <p className="text-white text-lg">Loading...</p>
//       </div>
//     }>
//       <Routes>

//         <Route path="/" element={<Landing />} />
//         <Route path="/tournaments" element={<Tournaments />} />
//         {/* <Route path="/teams" element={<TeamsPage />} />
//         <Route path="/players" element={<Players />} /> */}
//         <Route path="/liveScores" element={<LiveScores />} />
//         <Route path="/rankings" element={<Rankings />} />
//         <Route path="/blog" element={<Blog />} />

//         <Route element={<ProtectedRoute />}>
//           <Route path="/dashboard" element={<CricDashboardLayout />}>
//             <Route index element={<DashboardHome />} />

//             {/* ---------- ORGANIZER ---------- */}
//             <Route element={<RoleRoute allow={["organizer"]} />}>
//               <Route path="tournaments" element={<OrgTournaments />} />
//               <Route path="matches" element={<Matches />} />
//               <Route path="live-scores" element={<OrgLiveScores />} />
//               <Route path="points-table" element={<OrgPointsTable />} />
//               <Route path="statistics" element={<OrgStatistics />} />
//               <Route path="venues" element={<OrgVenues />} />
//               <Route path="scorers" element={<OrgScorer />} />
//             </Route>

//             {/* organizer or scorer (the backend allows both for scoring) */}
//             <Route element={<RoleRoute allow={["organizer", "scorer"]} />}>
//               <Route path="matches/:id/score" element={<MatchScoring />} />
//             </Route>

//             {/* ---------- CAPTAIN + ORGANIZER: their group of players ---------- */}
//             <Route element={<RoleRoute allow={["team", "organizer"]} />}>
//               <Route path="members" element={<GroupMembers />} />
//               <Route path="outsiders" element={<GroupOutsiders />} />
//               <Route path="group-requests" element={<GroupRequests />} />
//               <Route path="teams" element={<TeamsList />} />
//               <Route path="teams/:id" element={<TeamDetail />} />
//               <Route path="playing-xi" element={<CaptainPlayingXI />} />
//               <Route path="connection" element={<Integration />} />
//             </Route>

//             {/* ---------- CAPTAIN ---------- */}
//             <Route element={<RoleRoute allow={["team"]} />}>
//               <Route path="registrations" element={<MyRegistrations />} />
//             </Route>

//             {/* ---------- PLAYER ---------- */}
//             <Route element={<RoleRoute allow={["player"]} />}>
//               <Route path="profile" element={<PlayerProfile />} />
//               <Route path="my-group" element={<MyGroup />} />
//               <Route path="my-teams" element={<PlayerTeams />} />
//               <Route path="my-requests" element={<MyRequests />} />
//               <Route path="invitations" element={<MyInvites />} />
//             </Route>

//             {/* ---------- PLAYER + CAPTAIN ---------- */}
//             <Route element={<RoleRoute allow={["player", "team"]} />}>
//               <Route path="browse-tournaments" element={<BrowseTournaments />} />
//               <Route path="my-matches" element={<MyMatches />} />
//             </Route>

//             {/* ONLY the scorer scores (the organizer watches from Live Scores) */}
//             <Route element={<RoleRoute allow={["scorer"]} />}>
//               <Route path="matches/:id/score" element={<MatchScoring />} />
//             </Route>

//             {/* ---------- EVERYONE LOGGED IN ---------- */}
//             <Route path="notifications" element={<OrgNotifications />} />
//             <Route path="settings" element={<OrgSettings />} />
//           </Route>
//         </Route>

//         <Route
//           path="*"
//           element={
//             <div className="min-h-screen flex items-center justify-center bg-slate-900">
//               <h1 className="text-5xl font-bold text-white">
//                 Page is not Found
//               </h1>
//             </div>
//           }
//         />
//       </Routes>
//     </Suspense>
//   )
// }

// export default App;




import { lazy, Suspense, useEffect, useRef } from 'react'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import { useAppDispatch } from './store/hooks'
import { restoreSession } from './store/action/auth.action'

import ProtectedRoute from './routes/ProtectedRoute'
import RoleRoute from './routes/RoleRoute'
import MatchScoring from './pages/MatchScoring'
import DashboardHome from './pages/DashboardHome'

// captain + organizer: their group of players
import GroupMembers from './pages/group/GroupMembers'
import GroupOutsiders from './pages/group/GroupOutsiders'
import GroupRequests from './pages/group/GroupRequests'

// player
import PlayerProfile from './pages/player/PlayerProfile'
import MyGroup from './pages/player/MyGroup'
import PlayerTeams from './pages/player/PlayerTeams'
import MyRequests from './pages/player/MyRequests'
import MyInvites from './pages/player/MyInvites'


// captain + organizer: teams (several per owner) and Playing XI
import TeamsList from './pages/team/TeamsList'
import TeamDetail from './pages/team/TeamDetail'
import CaptainPlayingXI from './pages/captain/CaptainPlayingXI'


// captain (these two are rebuilt in the next part)
import MyRegistrations from './pages/captain/MyRegistrations'

// player + captain
import BrowseTournaments from './pages/captain/BrowseTournaments'

const Landing = lazy(() => import('./pages/Landing'));
const Tournaments = lazy(() => import('./pages/Tournaments'));
// const TeamsPage = lazy(() => import('./pages/TeamsPage'));
// const Players = lazy(() => import('./pages/Players'));
const LiveScores = lazy(() => import('./pages/LiveScores'));
const Rankings = lazy(() => import('./pages/Rankings'));
const Blog = lazy(() => import('./pages/Blog'));
const CricDashboardLayout = lazy(() => import('./pages/CricDashboardLayout'));
// const OrgTeams = lazy(() => import('./pages/OrgTeams'));
const Matches = lazy(() => import('./pages/Matches'));
const OrgLiveScores = lazy(() => import('./pages/OrgLiveScores'));
const OrgPointsTable = lazy(() => import('./pages/OrgPointsTable'));
const OrgStatistics = lazy(() => import('./pages/OrgStatistics'));
const OrgNotifications = lazy(() => import('./pages/OrgNotifications'));
const OrgSettings = lazy(() => import('./pages/OrgSettings'));
const OrgScorer = lazy(() => import('./pages/OrgScorer'));
const OrgTournaments = lazy(() => import('./pages/OrgTournaments'));
const OrgVenues = lazy(() => import('./pages/OrgVenues'));
const MyMatches = lazy(() => import('./pages/team/MyMatches'));
const CameraPage = lazy(() => import('./pages/camera/CameraPage'));
const CameraLinks = lazy(() => import('./pages/camera/CameraLinks'));
const Integration = lazy(() =>import('./pages/connection/Integration'));

function App() {
  const dispatch = useAppDispatch();
  const calledRef = useRef(false);
  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;
    dispatch(restoreSession());
  }, []);

  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <p className="text-white text-lg">Loading...</p>
      </div>
    }>
      <Routes>

        <Route path="/" element={<Landing />} />
        <Route path="/tournaments" element={<Tournaments />} />
        {/* <Route path="/teams" element={<TeamsPage />} />
        <Route path="/players" element={<Players />} /> */}
        <Route path="/liveScores" element={<LiveScores />} />
        <Route path="/rankings" element={<Rankings />} />
        <Route path="/blog" element={<Blog />} />

        {/* PUBLIC: the joining link itself is the permission, no login */}
        <Route path="/camera/:token" element={<CameraPage />} />

        <Route element={<ProtectedRoute />}>
          {/* organizer: copy the camera joining link of a match */}
          <Route element={<RoleRoute allow={["organizer"]} />}>
            <Route path="/dashboard/camera" element={<CameraLinks />} />
          </Route>

          <Route path="/dashboard" element={<CricDashboardLayout />}>
            <Route index element={<DashboardHome />} />

            {/* ---------- ORGANIZER ---------- */}
            <Route element={<RoleRoute allow={["organizer"]} />}>
              <Route path="tournaments" element={<OrgTournaments />} />
              <Route path="matches" element={<Matches />} />
              <Route path="live-scores" element={<OrgLiveScores />} />
              <Route path="points-table" element={<OrgPointsTable />} />
              <Route path="statistics" element={<OrgStatistics />} />
              <Route path="venues" element={<OrgVenues />} />
              <Route path="scorers" element={<OrgScorer />} />
            </Route>

            {/* organizer or scorer (the backend allows both for scoring) */}
            <Route element={<RoleRoute allow={["organizer", "scorer"]} />}>
              <Route path="matches/:id/score" element={<MatchScoring />} />
            </Route>

            {/* ---------- CAPTAIN + ORGANIZER: their group of players ---------- */}
            <Route element={<RoleRoute allow={["team", "organizer"]} />}>
              <Route path="members" element={<GroupMembers />} />
              <Route path="outsiders" element={<GroupOutsiders />} />
              <Route path="group-requests" element={<GroupRequests />} />
              <Route path="teams" element={<TeamsList />} />
              <Route path="teams/:id" element={<TeamDetail />} />
              <Route path="playing-xi" element={<CaptainPlayingXI />} />
              <Route path="connection" element={<Integration />} />
            </Route>

            {/* ---------- CAPTAIN ---------- */}
            <Route element={<RoleRoute allow={["team"]} />}>
              <Route path="registrations" element={<MyRegistrations />} />
            </Route>

            {/* ---------- PLAYER ---------- */}
            <Route element={<RoleRoute allow={["player"]} />}>
              <Route path="profile" element={<PlayerProfile />} />
              <Route path="my-group" element={<MyGroup />} />
              <Route path="my-teams" element={<PlayerTeams />} />
              <Route path="my-requests" element={<MyRequests />} />
              <Route path="invitations" element={<MyInvites />} />
            </Route>

            {/* ---------- PLAYER + CAPTAIN ---------- */}
            <Route element={<RoleRoute allow={["player", "team"]} />}>
              <Route path="browse-tournaments" element={<BrowseTournaments />} />
              <Route path="my-matches" element={<MyMatches />} />
            </Route>

            {/* ONLY the scorer scores (the organizer watches from Live Scores) */}
            <Route element={<RoleRoute allow={["scorer"]} />}>
              <Route path="matches/:id/score" element={<MatchScoring />} />
            </Route>

            {/* ---------- EVERYONE LOGGED IN ---------- */}
            <Route path="notifications" element={<OrgNotifications />} />
            <Route path="settings" element={<OrgSettings />} />
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-slate-900">
              <h1 className="text-5xl font-bold text-white">
                Page is not Found
              </h1>
            </div>
          }
        />
      </Routes>
    </Suspense>
  )
}

export default App; 