// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import toast from 'react-hot-toast';
// import { CalendarDays, ClipboardList, RefreshCw, Trophy, Users } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchMyRegistrations, withdrawTeam, errMsg } from '../../store/action/captain.action';

// const STATUS = {
//   pending: { chip: 'bg-amber-100 text-amber-800', bar: 'bg-amber-400' },
//   approved: { chip: 'bg-emerald-100 text-emerald-800', bar: 'bg-emerald-500' },
//   rejected: { chip: 'bg-rose-100 text-rose-700', bar: 'bg-rose-500' },
//   withdrawn: { chip: 'bg-slate-100 text-slate-600', bar: 'bg-slate-300' },
// };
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

// export default function MyRegistrations() {
//   const dispatch = useAppDispatch();
//   const { registrations = [] } = useAppSelector((s) => s.captain);
//   const [confirmFor, setConfirmFor] = useState(null);
//   const [busy, setBusy] = useState(false);

//   useEffect(() => { dispatch(fetchMyRegistrations()); }, [dispatch]);

//   const withdraw = async () => {
//     setBusy(true);
//     try {
//       await dispatch(withdrawTeam({ tournamentId: confirmFor._id })).unwrap();
//       toast.success('Entry withdrawn');
//       setConfirmFor(null);
//       dispatch(fetchMyRegistrations());
//     } catch (e) { toast.error(errMsg(e)); }
//     finally { setBusy(false); }
//   };

//   return (
//     <div className="h-full space-y-4 overflow-y-auto bg-[#f5f4ff] p-3 sm:p-5">
//       <header className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#f5f4ff] to-[#d9d4ff] p-4 sm:p-6">
//         <HeaderArt />
//         <div className="relative flex items-center gap-4">
//           <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b3df5] to-[#3b1fd6] text-white ring-4 ring-indigo-200/70">
//             <ClipboardList size={26} />
//           </div>
//           <div>
//             <h1 className="text-2xl font-extrabold text-indigo-950 sm:text-3xl">My registrations</h1>
//             <p className="text-sm text-slate-600">Your team’s entries and the organizer’s decision.</p>
//           </div>
//         </div>
//         <div className="relative mt-4 flex flex-wrap items-center gap-2 text-sm">
//           {['pending', 'approved', 'rejected'].map((s) => (
//             <span key={s} className={`rounded-full px-4 py-1.5 font-semibold capitalize ${STATUS[s].chip}`}>
//               {registrations.filter((r) => r.approvalStatus === s).length} {s}
//             </span>
//           ))}
//           <button onClick={() => dispatch(fetchMyRegistrations())} className="flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-50">
//             <RefreshCw size={14} /> Refresh
//           </button>
//         </div>
//       </header>

//       {!registrations.length ? (
//         <div className="rounded-2xl border border-dashed border-indigo-200 bg-white p-10 text-center text-sm text-slate-500">
//           No entries yet. <Link to="/dashboard/tournaments" className="font-semibold text-indigo-600 hover:underline">Find a tournament</Link>
//         </div>
//       ) : (
//         <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
//           {registrations.map((r) => {
//             const t = r.tournamentId || {};
//             const style = STATUS[r.approvalStatus] || STATUS.withdrawn;
//             const squad = r.players?.length;
//             const canWithdraw = t._id && ['pending', 'approved'].includes(r.approvalStatus) && !['ongoing', 'completed'].includes(t.status);
//             return (
//               <li key={r._id} className="flex flex-col overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
//                 <span className={`h-1.5 ${style.bar}`} />
//                 <div className="flex items-start justify-between gap-2 bg-gradient-to-r from-indigo-100 to-white p-4">
//                   <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-950 text-amber-300"><Trophy size={22} /></span>
//                   <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${style.chip}`}>{r.approvalStatus}</span>
//                 </div>
//                 <div className="flex flex-1 flex-col gap-3 p-4">
//                   <h2 title={t.name} className="truncate text-base font-bold text-indigo-950">{t.name || 'Tournament'}</h2>
//                   <div className="space-y-2 text-xs text-slate-600">
//                     <p className="flex items-center gap-2"><CalendarDays size={14} className="text-indigo-600" /> Starts {fmt(t.startDate)}</p>
//                     {squad != null && <p className="flex items-center gap-2"><Users size={14} className="text-indigo-600" /> {squad} players in squad</p>}
//                   </div>
//                   {canWithdraw && (
//                     <button onClick={() => setConfirmFor(t)} className="mt-auto w-full rounded-lg border border-rose-200 bg-rose-50 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-100">Withdraw</button>
//                   )}
//                 </div>
//               </li>
//             );
//           })}
//         </ul>
//       )}

//       {confirmFor && (
//         <div role="dialog" aria-modal="true" aria-label="Withdraw entry" onKeyDown={(e) => e.key === 'Escape' && setConfirmFor(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/50 p-4">
//           <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
//             <h2 className="text-lg font-bold text-indigo-950">Withdraw entry?</h2>
//             <p className="my-3 text-sm text-slate-600">Your team will be withdrawn from {confirmFor.name}.</p>
//             <div className="flex justify-end gap-2">
//               <button autoFocus onClick={() => setConfirmFor(null)} className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700">Cancel</button>
//               <button disabled={busy} onClick={withdraw} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Withdrawing...' : 'Withdraw entry'}</button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyRegistrations, withdrawTeam } from '../../store/action/captain.action';
import { errMsg } from '../../utils/errMsg';

const STYLE = {
  pending: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700', withdrawn: 'bg-slate-100 text-slate-500',
};
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '—');

// entries of ALL my teams
export default function MyRegistrations() {
  const dispatch = useAppDispatch();
  const { registrations, registrationsLoading } = useAppSelector((s) => s.captain);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { dispatch(fetchMyRegistrations()); }, []);

  const withdraw = async (entry) => {
    setBusyId(entry._id);
    try {
      await dispatch(withdrawTeam({ tournamentId: entry.tournamentId._id, teamId: entry.teamId._id })).unwrap();
      toast.success('Entry withdrawn');
      dispatch(fetchMyRegistrations());
    } catch (e) {
      toast.error(errMsg(e)); // e.g. matches already scheduled
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">My registrations</h1>
          <p className="text-sm text-slate-500">Tournament entries of all your teams and the organizer's decision.</p>
        </div>
        <button onClick={() => dispatch(fetchMyRegistrations())} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
          <RefreshCw size={14} className={registrationsLoading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {!registrations.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {registrationsLoading ? 'Loading...' : (<>No entries yet. <Link to="/dashboard/browse-tournaments" className="text-indigo-600 hover:underline">Find a tournament</Link></>)}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {registrations.map((r) => {
            const t = r.tournamentId || {};
            const canWithdraw = ['pending', 'approved'].includes(r.approvalStatus) && !['ongoing', 'completed'].includes(t.status);
            return (
              <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{r.teamId?.name || 'Team'} <span className="font-normal text-slate-400">in</span> {t.name || 'Tournament'}</p>
                  <p className="text-xs text-slate-500">Starts {fmt(t.startDate)} · {r.players?.length || 0} players in squad</p>
                  {r.approvalStatus === 'rejected' && r.rejectionReason && <p className="mt-1 text-sm text-rose-600">Reason: {r.rejectionReason}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STYLE[r.approvalStatus]}`}>{r.approvalStatus}</span>
                  {canWithdraw && (
                    <button onClick={() => withdraw(r)} disabled={busyId === r._id} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                      {busyId === r._id ? '...' : 'Withdraw'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}