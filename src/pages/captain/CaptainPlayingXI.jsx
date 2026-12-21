import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyTeam } from '../../store/action/captain.action';
import PlayingXI from '../PlayingXI';

// Captain's Playing XI: reuses your existing builder, but only for the captain's own team.
export default function CaptainPlayingXI() {
  const dispatch = useAppDispatch();
  const { myTeam, teamLoaded, teamLoading } = useAppSelector((s) => s.captain);

  useEffect(() => { dispatch(fetchMyTeam()); }, []);

  if (!teamLoaded && teamLoading) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

  if (teamLoaded && !myTeam) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-700">Create your team first</p>
          <p className="mb-4 text-sm text-slate-500">You need a team with at least 11 players to pick a Playing XI.</p>
          <Link to="/dashboard/team" className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Go to My Team</Link>
        </div>
      </div>
    );
  }
  if (!myTeam) return null;

  return (
    <div className="h-full overflow-y-auto">
      <PlayingXI key={myTeam._id} teams={[myTeam]} initialTeamId={myTeam._id} />
    </div>
  );
}
