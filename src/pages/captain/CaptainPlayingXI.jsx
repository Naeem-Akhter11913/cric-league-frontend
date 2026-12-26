// import { useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchMyTeam } from '../../store/action/captain.action';
// import PlayingXI from '../PlayingXI';

// // Captain's Playing XI: reuses your existing builder, but only for the captain's own team.
// export default function CaptainPlayingXI() {
//   const dispatch = useAppDispatch();
//   const { myTeam, teamLoaded, teamLoading } = useAppSelector((s) => s.captain);

//   useEffect(() => { dispatch(fetchMyTeam()); }, []);

//   if (!teamLoaded && teamLoading) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

//   if (teamLoaded && !myTeam) {
//     return (
//       <div className="p-6">
//         <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
//           <p className="font-semibold text-slate-700">Create your team first</p>
//           <p className="mb-4 text-sm text-slate-500">You need a team with at least 11 players to pick a Playing XI.</p>
//           <Link to="/dashboard/team" className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Go to My Team</Link>
//         </div>
//       </div>
//     );
//   }
//   if (!myTeam) return null;

//   return (
//     <div className="h-full overflow-y-auto">
//       <PlayingXI key={myTeam._id} teams={[myTeam]} initialTeamId={myTeam._id} />
//     </div>
//   );
// }


import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTeams, fetchTeam } from '../../store/action/teams.action';
import { clearTeamDetail } from '../../store/Slice/teamsSlice';
import PlayingXI from '../PlayingXI';

// Captain + organizer: pick one of MY teams, then build its Playing XI with your existing builder.
export default function CaptainPlayingXI() {
  const dispatch = useAppDispatch();
  const { list, listLoaded, detail } = useAppSelector((s) => s.teams);
  const [teamId, setTeamId] = useState('');

  useEffect(() => { dispatch(fetchTeams()); return () => { dispatch(clearTeamDetail()); }; }, []);
  useEffect(() => { if (!teamId && list.length) setTeamId(list[0]._id); }, [list]);
  useEffect(() => { if (teamId) dispatch(fetchTeam(teamId)); }, [teamId]);

  const team = detail && detail._id === teamId ? detail : null;

  if (listLoaded && !list.length) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-700">Create a team first</p>
          <p className="mb-4 text-sm text-slate-500">A Playing XI is picked from a team's squad.</p>
          <Link to="/dashboard/teams" className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Go to My teams</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex flex-wrap items-center gap-3 px-4 pt-4 sm:px-6">
        <label className="text-sm font-medium text-slate-600" htmlFor="xi-team">Team</label>
        <select id="xi-team" value={teamId} onChange={(e) => setTeamId(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
          {list.map((t) => <option key={t._id} value={t._id}>{t.name} ({t.playerCount} players)</option>)}
        </select>
        {team && team.players.length < 11 && (
          <span className="text-sm text-amber-600">This team has {team.players.length} players. A Playing XI needs 11. <Link to={`/dashboard/teams/${team._id}`} className="underline">Edit squad</Link></span>
        )}
      </div>
      {!team ? <div className="p-6 text-sm text-slate-500">Loading team...</div> : (
        <PlayingXI key={team._id} teams={[team]} initialTeamId={team._id} />
      )}
    </div>
  );
}