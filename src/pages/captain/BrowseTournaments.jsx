import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, Trophy, Users, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchTournaments, fetchMyTeam, fetchMyRegistrations, registerTeam, withdrawTeam, errMsg,
} from '../../store/action/captain.action';

// Used by BOTH roles: a player only looks, a captain can also register the team.
const FILTERS = [
  { value: 'registration_open', label: 'Open for registration' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
];
const ENTRY_STYLE = {
  pending: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700', withdrawn: 'bg-slate-100 text-slate-500',
};
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '—');

function SquadModal({ tournament, team, onClose, onSubmit, busy }) {
  const roster = team?.players || [];
  const min = tournament.minSquadSize || 11;
  const max = tournament.maxSquadSize || 15;
  const [picked, setPicked] = useState(() => new Set(roster.slice(0, max).map((p) => p._id)));
  const toggle = (id) => setPicked((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const valid = picked.size >= min && picked.size <= max;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <div>
            <h3 className="font-semibold text-slate-800">Choose your squad</h3>
            <p className="text-xs text-slate-500">{tournament.name} · pick {min} to {max} players</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
          {roster.map((p) => (
            <label key={p._id} className="flex cursor-pointer items-center gap-3 p-3 hover:bg-slate-50">
              <input type="checkbox" checked={picked.has(p._id)} onChange={() => toggle(p._id)} />
              <span className="text-sm text-slate-700">{p.userId?.name || 'Player'}</span>
            </label>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 p-4">
          <span className={`text-sm ${valid ? 'text-emerald-600' : 'text-rose-600'}`}>{picked.size} selected</span>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button disabled={!valid || busy} onClick={() => onSubmit([...picked])}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50">{busy ? 'Submitting...' : 'Submit entry'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BrowseTournaments() {
  const dispatch = useAppDispatch();
  const role = useAppSelector((s) => s.auth.user?.role);
  const isCaptain = role === 'team';
  const { tournaments, tournamentsLoading, myTeam, teamLoaded, registrations } = useAppSelector((s) => s.captain);

  const [status, setStatus] = useState('registration_open');
  const [modalFor, setModalFor] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { dispatch(fetchTournaments({ status, limit: 50 })); }, [status]);
  useEffect(() => {
    if (!isCaptain) return;
    dispatch(fetchMyTeam());
    dispatch(fetchMyRegistrations());
  }, [isCaptain]);

  const entryByTournament = useMemo(() => {
    const m = {};
    registrations.forEach((r) => { m[r.tournamentId?._id] = r; });
    return m;
  }, [registrations]);

  const refresh = () => { dispatch(fetchTournaments({ status, limit: 50 })); dispatch(fetchMyRegistrations()); };

  const submitEntry = async (players) => {
    setBusy(true);
    try {
      await dispatch(registerTeam({ tournamentId: modalFor._id, players })).unwrap();
      toast.success('Entry submitted. Waiting for the organizer.');
      setModalFor(null);
      refresh();
    } catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };

  const withdraw = async (t) => {
    try {
      await dispatch(withdrawTeam({ tournamentId: t._id })).unwrap();
      toast.success('Entry withdrawn');
      refresh();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const captainAction = (t) => {
    const entry = entryByTournament[t._id];
    const active = entry && ['pending', 'approved'].includes(entry.approvalStatus);
    if (active) {
      return (
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${ENTRY_STYLE[entry.approvalStatus]}`}>{entry.approvalStatus}</span>
          {!['ongoing', 'completed'].includes(t.status) && (
            <button onClick={() => withdraw(t)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50">Withdraw</button>
          )}
        </div>
      );
    }
    if (t.status !== 'registration_open') return null;
    if (teamLoaded && !myTeam) return <Link to="/dashboard/team" className="text-sm text-indigo-600 hover:underline">Create your team to register</Link>;
    const deadlinePassed = t.registrationDeadline && new Date(t.registrationDeadline) < new Date();
    if (deadlinePassed) return <span className="text-xs text-slate-500">Registration closed</span>;
    if (t.teamCount >= t.maxTeams) return <span className="text-xs text-slate-500">Tournament is full</span>;
    const enough = (myTeam?.players?.length || 0) >= (t.minSquadSize || 11);
    return (
      <div>
        <button disabled={!enough} onClick={() => setModalFor(t)}
          className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
          {entry ? 'Register again' : 'Register team'}
        </button>
        {!enough && <p className="mt-1 text-xs text-slate-500">You need at least {t.minSquadSize || 11} players in your team.</p>}
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-800">Tournaments</h1>
        <p className="text-sm text-slate-500">{isCaptain ? 'Enter your team in an open tournament.' : 'Browse tournaments.'}</p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.value} onClick={() => setStatus(f.value)}
            className={`rounded-full border px-3 py-1 text-sm transition ${status === f.value ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{f.label}</button>
        ))}
      </div>

      {!tournaments.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {tournamentsLoading ? 'Loading...' : 'No tournaments here right now.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tournaments.map((t) => (
            <div key={t._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Trophy size={16} className="text-indigo-500" />
                <p className="font-semibold text-slate-800 truncate">{t.name}</p>
              </div>
              <div className="space-y-1 text-xs text-slate-500">
                <p>{t.format}{t.formatType ? ` · ${t.formatType}` : ''}</p>
                <p className="flex items-center gap-1"><CalendarDays size={12} /> {fmt(t.startDate)} – {fmt(t.endDate)}</p>
                {t.status === 'registration_open' && <p>Register by {fmt(t.registrationDeadline)}</p>}
                <p className="flex items-center gap-1"><Users size={12} /> {t.teamCount} / {t.maxTeams} teams</p>
                {t.organizer?.name && <p>Organizer: {t.organizer.name}</p>}
              </div>
              {isCaptain && <div className="mt-auto">{captainAction(t)}</div>}
            </div>
          ))}
        </div>
      )}

      {modalFor && <SquadModal tournament={modalFor} team={myTeam} busy={busy} onClose={() => setModalFor(null)} onSubmit={submitEntry} />}
    </div>
  );
}
