import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchTeams, fetchTeam } from '../store/action/teams.action';
import { registerTeam, fetchMyRegistrations } from '../store/action/captain.action';
import { errMsg } from '../utils/errMsg';

// Enter ONE of my teams in a tournament: choose the team, then choose its squad for this tournament.
// Used by the captain (waits for approval) and by the organizer for their own tournament (approved at once).
export default function EntryModal({ tournament, onClose, onDone }) {
  const dispatch = useAppDispatch();
  const { list: teams, listLoaded, detail } = useAppSelector((s) => s.teams);
  const { registrations } = useAppSelector((s) => s.captain);

  const min = tournament.minSquadSize || 11;
  const max = tournament.maxSquadSize || 15;
  const [teamId, setTeamId] = useState('');
  const [picked, setPicked] = useState(new Set());
  const [busy, setBusy] = useState(false);

  useEffect(() => { dispatch(fetchTeams()); dispatch(fetchMyRegistrations()); }, []);
  useEffect(() => { if (teamId) dispatch(fetchTeam(teamId)); }, [teamId]);

  const team = detail && detail._id === teamId ? detail : null;
  useEffect(() => { if (team) setPicked(new Set(team.players.slice(0, max).map((p) => p._id))); }, [team]);

  // teams that are already entered (pending or approved) in THIS tournament
  const entered = useMemo(
    () => new Set(registrations
      .filter((r) => r.tournamentId?._id === tournament._id && ['pending', 'approved'].includes(r.approvalStatus))
      .map((r) => r.teamId?._id)),
    [registrations, tournament._id]
  );

  const reason = (t) => {
    if (entered.has(t._id)) return 'already entered';
    if (t.status !== 'active') return t.status;
    if (t.playerCount < min) return `needs ${min}+ players`;
    return '';
  };

  const toggle = (pid) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(pid)) next.delete(pid);
    else if (next.size >= max) { toast.error(`At most ${max} players`); return prev; }
    else next.add(pid);
    return next;
  });

  const valid = !!team && picked.size >= min && picked.size <= max;

  const submit = async () => {
    setBusy(true);
    try {
      const res = await dispatch(registerTeam({ tournamentId: tournament._id, teamId, players: [...picked] })).unwrap();
      toast.success(res?.message || 'Team entered');
      onDone?.();
      onClose();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 p-4">
          <div>
            <h3 className="font-semibold text-slate-800">Enter a team</h3>
            <p className="text-xs text-slate-500">{tournament.name} · squad of {min} to {max} players</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {listLoaded && !teams.length ? (
            <p className="text-sm text-slate-500">You have no teams yet. Create one in Teams first.</p>
          ) : (
            <label className="block">
              <span className="block text-xs font-medium text-slate-500 mb-1.5">Team</span>
              <select value={teamId} onChange={(e) => { setTeamId(e.target.value); setPicked(new Set()); }}
                className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                <option value="">Select a team</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id} disabled={!!reason(t)}>
                    {t.name} ({t.playerCount} players){reason(t) ? ` · ${reason(t)}` : ''}
                  </option>
                ))}
              </select>
            </label>
          )}

          {teamId && !team && <p className="text-sm text-slate-500">Loading squad...</p>}
          {team && (
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">Players for this tournament</p>
              <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
                {team.players.map((p) => (
                  <label key={p._id} className="flex cursor-pointer items-center gap-3 p-2.5 hover:bg-slate-50">
                    <input type="checkbox" checked={picked.has(p._id)} onChange={() => toggle(p._id)} />
                    <span className="text-sm text-slate-700">{p.userId?.name || 'Player'}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 p-4">
          <span className={`text-sm ${valid || !team ? 'text-slate-500' : 'text-rose-600'}`}>{picked.size} selected</span>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button onClick={submit} disabled={!valid || busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50">
              {busy ? 'Submitting...' : 'Submit entry'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}