// import { useEffect, useMemo, useState } from 'react';
// import { Link } from 'react-router-dom';
// import toast from 'react-hot-toast';
// import { AlertCircle, CheckCircle2, Trophy, Users, X } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import {
//   fetchTournaments, fetchMyTeam, fetchMyRegistrations, registerTeam, withdrawTeam, errMsg,
// } from '../../store/action/captain.action';

// // Used by BOTH roles: a player only looks, a captain can also register the team.
// const MAX_ROSTER = 25;
// const FILTERS = [
//   { value: 'registration_open', label: 'Open for registration' },
//   { value: 'ongoing', label: 'Ongoing' },
//   { value: 'upcoming', label: 'Upcoming' },
//   { value: 'completed', label: 'Completed' },
// ];
// const ENTRY_STYLE = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-emerald-100 text-emerald-800' };
// const primaryBtn = 'rounded-lg bg-gradient-to-b from-[#5b3df5] to-[#3b1fd6] px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50';
// const plainBtn = 'rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50';
// const fmt = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

// const HeaderArt = () => (
//   <svg viewBox="0 0 700 250" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 md:block">
//     <path d="M0 250Q230 110 700 100V250Z" fill="#c7bfff" opacity=".45" />
//     <path d="M80 250Q350 150 700 160V250Z" fill="#a99cfa" opacity=".35" />
//     <path d="M40 250Q90 130 230 95M110 250Q140 150 250 110" stroke="#8b7cf6" strokeWidth="14" strokeLinecap="round" fill="none" opacity=".4" />
//     <path d="M82 40v80M642 35v80" stroke="#8b80e8" strokeWidth="5" />
//     <g strokeLinecap="round" strokeLinejoin="round" fill="none">
//       <path d="M255 30 325 90" stroke="#d99a5b" strokeWidth="28" />
//       <path d="M325 90 350 110" stroke="#1e3a8a" strokeWidth="11" />
//       <path d="M430 215 380 250M455 215 505 250" stroke="#1e3a8a" strokeWidth="34" />
//       <path d="M415 125 455 205" stroke="#1d4ed8" strokeWidth="62" />
//       <path d="M410 125 385 160 355 115M440 120 410 150 360 118" stroke="#c98760" strokeWidth="17" />
//       <path d="M410 125 392 150M440 120 420 140" stroke="#1d4ed8" strokeWidth="24" />
//       <path d="M345 108 362 122" stroke="#f1f5f9" strokeWidth="24" />
//     </g>
//     <circle cx="418" cy="80" r="23" fill="#c98760" />
//     <path d="M392 77a26 28 0 0 1 52-2l-2 14-10-14z" fill="#1e3a8a" />
//     <path d="M396 82h24v24M398 94h22" stroke="#cbd5e1" strokeWidth="3" fill="none" />
//     <circle cx="575" cy="100" r="22" fill="#be123c" />
//     <path d="M562 118Q566 92 591 84" stroke="#fecdd3" strokeWidth="3" fill="none" />
//   </svg>
// );

// function Modal({ title, onClose, children }) {
//   return (
//     <div role="dialog" aria-modal="true" aria-label={title} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/50 p-4">
//       <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
//         <div className="mb-3 flex items-center justify-between gap-3">
//           <h2 className="text-lg font-bold text-indigo-950">{title}</h2>
//           <button autoFocus onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
//         </div>
//         {children}
//       </div>
//     </div>
//   );
// }

// function SquadModal({ tournament, team, onClose, onSubmit, busy }) {
//   const roster = team?.players || [];
//   const min = tournament.minSquadSize || 11;
//   const max = tournament.maxSquadSize || 15;
//   const [picked, setPicked] = useState(() => new Set(roster.slice(0, max).map((p) => p._id)));
//   const toggle = (id) => setPicked((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
//   const valid = picked.size >= min && picked.size <= max;

//   return (
//     <Modal title="Choose your squad" onClose={onClose}>
//       <p className="mb-3 text-xs text-slate-500">{tournament.name}: pick {min} to {max} players</p>
//       <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
//         {roster.map((p) => (
//           <label key={p._id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${picked.has(p._id) ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}>
//             <input type="checkbox" className="accent-indigo-600" checked={picked.has(p._id)} onChange={() => toggle(p._id)} />
//             <span className="truncate text-sm text-slate-700">{p.userId?.name || 'Player'}</span>
//           </label>
//         ))}
//       </div>
//       <div className="mt-4 flex items-center justify-between gap-2">
//         <span className={`text-sm font-semibold ${valid ? 'text-emerald-600' : 'text-rose-600'}`}>{picked.size} selected</span>
//         <div className="flex gap-2">
//           <button onClick={onClose} className={plainBtn}>Cancel</button>
//           <button disabled={!valid || busy} onClick={() => onSubmit([...picked])} className={primaryBtn}>{busy ? 'Submitting...' : 'Submit entry'}</button>
//         </div>
//       </div>
//     </Modal>
//   );
// }

// export default function BrowseTournaments() {
//   const dispatch = useAppDispatch();
//   const role = useAppSelector((s) => s.auth.user?.role);
//   const isCaptain = role === 'team';
//   const { tournaments, tournamentsLoading, myTeam, teamLoaded, registrations } = useAppSelector((s) => s.captain);

//   const [status, setStatus] = useState('registration_open');
//   const [modalFor, setModalFor] = useState(null);
//   const [withdrawFor, setWithdrawFor] = useState(null);
//   const [busy, setBusy] = useState(false);

//   useEffect(() => { dispatch(fetchTournaments({ status, limit: 50 })); }, [status]);
//   useEffect(() => {
//     if (!isCaptain) return;
//     dispatch(fetchMyTeam());
//     dispatch(fetchMyRegistrations());
//   }, [isCaptain]);

//   const players = myTeam?.players?.length || 0;

//   const entryByTournament = useMemo(() => {
//     const m = {};
//     registrations.forEach((r) => { m[r.tournamentId?._id] = r; });
//     return m;
//   }, [registrations]);

//   const refresh = () => { dispatch(fetchTournaments({ status, limit: 50 })); dispatch(fetchMyRegistrations()); };

//   const submitEntry = async (players) => {
//     setBusy(true);
//     try {
//       await dispatch(registerTeam({ tournamentId: modalFor._id, players })).unwrap();
//       toast.success('Entry submitted. Waiting for the organizer.');
//       setModalFor(null);
//       refresh();
//     } catch (e) { toast.error(errMsg(e)); }
//     finally { setBusy(false); }
//   };

//   const withdraw = async () => {
//     setBusy(true);
//     try {
//       await dispatch(withdrawTeam({ tournamentId: withdrawFor._id })).unwrap();
//       toast.success('Entry withdrawn');
//       setWithdrawFor(null);
//       refresh();
//     } catch (e) { toast.error(errMsg(e)); }
//     finally { setBusy(false); }
//   };

//   const captainAction = (t) => {
//     const entry = entryByTournament[t._id];
//     if (entry && ['pending', 'approved'].includes(entry.approvalStatus)) {
//       return (
//         <div className="flex items-center justify-between gap-2">
//           <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${ENTRY_STYLE[entry.approvalStatus]}`}>{entry.approvalStatus}</span>
//           {!['ongoing', 'completed'].includes(t.status) && (
//             <button onClick={() => setWithdrawFor(t)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100">Withdraw</button>
//           )}
//         </div>
//       );
//     }
//     if (t.status !== 'registration_open') return null;
//     if (teamLoaded && !myTeam) return <Link to="/dashboard/team" className="text-sm font-semibold text-indigo-600 hover:underline">Create your team to register</Link>;
//     if (t.registrationDeadline && new Date(t.registrationDeadline) < new Date()) return <p className="text-xs font-semibold text-slate-500">Registration closed</p>;
//     if (t.teamCount >= t.maxTeams) return <p className="text-xs font-semibold text-slate-500">Tournament is full</p>;
//     const enough = (myTeam?.players?.length || 0) >= (t.minSquadSize || 11);
//     return (
//       <div>
//         <button disabled={!enough} onClick={() => setModalFor(t)} className={`${primaryBtn} w-full`}>{entry ? 'Register again' : 'Register team'}</button>
//         {!enough && <p className="mt-1 text-xs text-slate-500">You need at least {t.minSquadSize || 11} players in your team.</p>}
//       </div>
//     );
//   };

//   return (
//     <div className="h-full space-y-4 overflow-y-auto bg-[#f5f4ff] p-3 sm:p-5">
//       <header className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#f5f4ff] to-[#d9d4ff] p-4 sm:p-6">
//         <HeaderArt />
//         <div className="relative flex items-center gap-4">
//           <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b3df5] to-[#3b1fd6] text-white ring-4 ring-indigo-200/70">
//             <Trophy size={26} />
//           </div>
//           <div>
//             <h1 className="text-2xl font-extrabold text-indigo-950 sm:text-3xl">Tournaments</h1>
//             <p className="text-sm text-slate-600">{isCaptain ? 'Find an open tournament and enter your team.' : 'Browse tournaments and follow the action.'}</p>
//           </div>
//         </div>
//         {isCaptain && myTeam && (
//           <div className="relative mt-4 flex flex-wrap items-center gap-4 text-sm">
//             <span className="flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-slate-700">
//               <Users size={16} /> Your Team: <b>{players} / {MAX_ROSTER}</b> Players
//             </span>
//             <span className="h-2 w-48 overflow-hidden rounded-full bg-indigo-200">
//               <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (players / MAX_ROSTER) * 100)}%` }} />
//             </span>
//             <span className={`flex items-center gap-2 rounded-full px-4 py-1.5 font-semibold ${players >= 11 ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
//               {players >= 11 ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
//               {players >= 11 ? 'Squad of 11 ready' : `${11 - players} more players to make 11`}
//             </span>
//           </div>
//         )}
//       </header>

//       <div className="flex gap-1 overflow-x-auto rounded-xl border border-indigo-100 bg-white p-1">
//         {FILTERS.map((f) => (
//           <button key={f.value} onClick={() => setStatus(f.value)} aria-pressed={status === f.value}
//             className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${status === f.value ? 'bg-indigo-950 text-white' : 'text-slate-600 hover:bg-indigo-50'}`}>{f.label}</button>
//         ))}
//       </div>

//       {tournamentsLoading || !tournaments.length ? (
//         <div className="rounded-2xl border border-dashed border-indigo-200 bg-white p-10 text-center text-sm text-slate-500">
//           {tournamentsLoading ? 'Loading...' : 'No tournaments here right now. Try another filter.'}
//         </div>
//       ) : (
//         <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
//           {tournaments.map((t) => (
//             <article key={t._id} className="flex flex-col overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
//               <div className="flex items-start gap-3 bg-gradient-to-r from-indigo-100 to-white p-4">
//                 <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-950 text-amber-300"><Trophy size={20} /></span>
//                 <div className="min-w-0">
//                   <h2 title={t.name} className="truncate font-bold text-indigo-950">{t.name}</h2>
//                   <p className="text-xs capitalize text-slate-500">{[t.format, t.formatType].filter(Boolean).join(', ').replaceAll('_', ' ')}</p>
//                 </div>
//               </div>
//               <div className="flex flex-1 flex-col gap-3 p-4">
//                 <dl className="grid grid-cols-2 gap-3 text-xs">
//                   {[['Starts', fmt(t.startDate)], ['Ends', fmt(t.endDate)],
//                     ...(t.status === 'registration_open' ? [['Register by', fmt(t.registrationDeadline)]] : []),
//                     ...(t.organizer?.name ? [['Organizer', t.organizer.name]] : [])].map(([k, v]) => (
//                     <div key={k} className="min-w-0"><dt className="text-slate-500">{k}</dt><dd className="truncate font-semibold text-slate-800">{v}</dd></div>
//                   ))}
//                 </dl>
//                 <div>
//                   <p className="mb-1 text-xs text-slate-600">{t.teamCount} of {t.maxTeams} teams joined</p>
//                   <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
//                     <div className="h-full rounded-full bg-[#5b3df5]" style={{ width: `${Math.min(100, (t.teamCount / t.maxTeams) * 100 || 0)}%` }} />
//                   </div>
//                 </div>
//                 {isCaptain && <div className="mt-auto">{captainAction(t)}</div>}
//               </div>
//             </article>
//           ))}
//         </div>
//       )}

//       {modalFor && <SquadModal tournament={modalFor} team={myTeam} busy={busy} onClose={() => setModalFor(null)} onSubmit={submitEntry} />}

//       {withdrawFor && (
//         <Modal title="Withdraw entry?" onClose={() => setWithdrawFor(null)}>
//           <p className="mb-4 text-sm text-slate-600">Your team will be withdrawn from {withdrawFor.name}.</p>
//           <div className="flex justify-end gap-2">
//             <button onClick={() => setWithdrawFor(null)} className={plainBtn}>Cancel</button>
//             <button disabled={busy} onClick={withdraw} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Withdrawing...' : 'Withdraw entry'}</button>
//           </div>
//         </Modal>
//       )}
//     </div>
//   );
// }


import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, Trophy, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTournaments, fetchMyRegistrations, withdrawTeam } from '../../store/action/captain.action';
import { fetchTeams } from '../../store/action/teams.action';
import EntryModal from '../EntryModal';
import { errMsg } from '../../utils/errMsg';

// Used by BOTH roles: a player only looks, a captain can also enter his teams.
const FILTERS = [
  { value: 'registration_open', label: 'Open for registration' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
];
const ENTRY_STYLE = {
  pending: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700',
};
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '—');

export default function BrowseTournaments() {
  const dispatch = useAppDispatch();
  const role = useAppSelector((s) => s.auth.user?.role);
  const isCaptain = role === 'team';
  const { tournaments, tournamentsLoading, registrations } = useAppSelector((s) => s.captain);
  const { list: teams, listLoaded } = useAppSelector((s) => s.teams);

  const [status, setStatus] = useState('registration_open');
  const [entryFor, setEntryFor] = useState(null);

  useEffect(() => { dispatch(fetchTournaments({ status, limit: 50 })); }, [status]);
  useEffect(() => {
    if (!isCaptain) return;
    dispatch(fetchTeams());
    dispatch(fetchMyRegistrations());
  }, [isCaptain]);

  // my active entries (pending / approved) per tournament
  const entriesByTournament = useMemo(() => {
    const m = {};
    registrations
      .filter((r) => ['pending', 'approved'].includes(r.approvalStatus))
      .forEach((r) => { const k = r.tournamentId?._id; (m[k] = m[k] || []).push(r); });
    return m;
  }, [registrations]);

  const refresh = () => { dispatch(fetchTournaments({ status, limit: 50 })); dispatch(fetchMyRegistrations()); };

  const withdraw = async (t, entry) => {
    try {
      await dispatch(withdrawTeam({ tournamentId: t._id, teamId: entry.teamId._id })).unwrap();
      toast.success(`${entry.teamId.name} withdrawn`);
      refresh();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const ownerArea = (t) => {
    const mine = entriesByTournament[t._id] || [];
    const canWithdraw = !['ongoing', 'completed'].includes(t.status);
    const deadlinePassed = t.registrationDeadline && new Date(t.registrationDeadline) < new Date();

    let enter = null;
    if (t.status === 'registration_open') {
      if (listLoaded && !teams.length) enter = <Link to="/dashboard/teams" className="text-sm text-indigo-600 hover:underline">Create a team to enter</Link>;
      else if (deadlinePassed) enter = <span className="text-xs text-slate-500">Registration closed</span>;
      else if (t.teamCount >= t.maxTeams) enter = <span className="text-xs text-slate-500">Tournament is full</span>;
      else enter = (
        <button onClick={() => setEntryFor(t)} className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500">
          {mine.length ? 'Enter another team' : 'Enter a team'}
        </button>
      );
    }

    return (
      <div className="space-y-2">
        {mine.map((e) => (
          <div key={e._id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
            <span className="min-w-0 truncate text-sm text-slate-700">{e.teamId?.name}</span>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${ENTRY_STYLE[e.approvalStatus]}`}>{e.approvalStatus}</span>
              {canWithdraw && <button onClick={() => withdraw(t, e)} className="text-xs text-slate-500 hover:underline">Withdraw</button>}
            </div>
          </div>
        ))}
        {enter}
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-800">Tournaments</h1>
        <p className="text-sm text-slate-500">{isCaptain ? 'Enter your teams in an open tournament.' : 'Browse tournaments.'}</p>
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
                {t.status === 'registration_open' && <p>Register by {fmt(t.registrationDeadline)} · squad of {t.minSquadSize}–{t.maxSquadSize}</p>}
                <p className="flex items-center gap-1"><Users size={12} /> {t.teamCount} / {t.maxTeams} teams</p>
                {t.organizer?.name && <p>Organizer: {t.organizer.name}</p>}
              </div>
              {isCaptain && <div className="mt-auto">{ownerArea(t)}</div>}
            </div>
          ))}
        </div>
      )}

      {entryFor && <EntryModal tournament={entryFor} onClose={() => setEntryFor(null)} onDone={refresh} />}
    </div>
  );
}