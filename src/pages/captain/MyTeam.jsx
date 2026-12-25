// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import toast from 'react-hot-toast';
// import { Pencil, Trash2, Users, UserPlus } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchMyTeam, createMyTeam, updateMyTeam, deleteMyTeam, errMsg } from '../../store/action/captain.action';
// import { removeTeamPlayer } from '../../store/action/membership.action';

// const MAX_ROSTER = 25;
// const TYPE_LABEL = { batter: 'Batter', bowler: 'Bowler', all_rounder: 'All-rounder', wicket_keeper: 'Wicket-keeper' };
// const inputCls = 'w-full h-9 rounded-lg border border-indigo-100 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';
// const primaryBtn = 'inline-flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#5b3df5] to-[#3b1fd6] px-3 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60';
// const plainBtn = 'inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-50';

// // logoUrl must be a real URL (or empty) - the backend rejects anything else
// const toPayload = (f) => ({ name: f.name.trim(), ...(f.logoUrl.trim() && { logoUrl: f.logoUrl.trim() }) });

// const HeaderArt = () => (
//   <svg viewBox="0 0 700 250" preserveAspectRatio="xMaxYMax slice" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 md:block" aria-hidden="true">
//     <path d="M0 250Q230 110 700 100V250Z" fill="#c7bfff" opacity=".45" />
//     <path d="M80 250Q350 150 700 160V250Z" fill="#a99cfa" opacity=".35" />
//     <path d="M40 250Q90 130 230 95M110 250Q140 150 250 110" stroke="#8b7cf6" strokeWidth="14" strokeLinecap="round" fill="none" opacity=".4" />
//     {/* floodlights */}
//     {[[80, 50], [640, 45]].map(([x, y]) => (
//       <g key={x} fill="#8b80e8">
//         <rect x={x + 21} y={y + 40} width="5" height="80" />
//         {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
//           <rect key={`${r}${c}`} x={x + c * 13} y={y + r * 13} width="10" height="10" rx="2" />
//         )))}
//       </g>
//     ))}
//     {/* batter */}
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

// const PageHeader = () => (
//   <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#f5f4ff] to-[#e4e0ff] p-4 sm:p-6">
//     <HeaderArt />
//     <div className="relative flex items-center gap-3">
//       <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b3df5] to-[#3b1fd6] text-white ring-4 ring-indigo-200/70">
//         <Users size={24} fill="currentColor" />
//       </div>
//       <div>
//         <h1 className="text-xl font-extrabold text-indigo-950 sm:text-2xl">My Team</h1>
//         <p className="text-xs text-slate-600 sm:text-sm">Manage your team, update details and remove players.</p>
//       </div>
//     </div>
//   </div>
// );

// function TeamForm({ initial, submitLabel, busy, onSubmit, onCancel }) {
//   const [f, setF] = useState(initial);
//   return (
//     <form onSubmit={(e) => { e.preventDefault(); onSubmit(toPayload(f)); }} className="space-y-3">
//       <label className="block">
//         <span className="mb-1 block text-xs font-medium text-slate-500">Team name</span>
//         <input required minLength={2} maxLength={60} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} />
//       </label>
//       <label className="block">
//         <span className="mb-1 block text-xs font-medium text-slate-500">Logo URL (optional)</span>
//         <input type="url" placeholder="https://..." value={f.logoUrl} onChange={(e) => setF({ ...f, logoUrl: e.target.value })} className={inputCls} />
//       </label>
//       <div className="flex gap-2">
//         <button type="submit" disabled={busy} className={primaryBtn}>{busy ? 'Saving...' : submitLabel}</button>
//         {onCancel && <button type="button" onClick={onCancel} className={plainBtn}>Cancel</button>}
//       </div>
//     </form>
//   );
// }

// export default function MyTeam() {
//   const dispatch = useAppDispatch();
//   const { myTeam, teamLoaded, teamLoading } = useAppSelector((s) => s.captain);
//   const [editing, setEditing] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [confirmDelete, setConfirmDelete] = useState(false);
//   const [removeId, setRemoveId] = useState(null);

//   useEffect(() => { dispatch(fetchMyTeam()); }, []);

//   const run = async (fn, okMsg) => {
//     setBusy(true);
//     try { await fn(); if (okMsg) toast.success(okMsg); return true; }
//     catch (e) { toast.error(errMsg(e)); return false; }
//     finally { setBusy(false); }
//   };

//   const create = (payload) => run(async () => { await dispatch(createMyTeam(payload)).unwrap(); await dispatch(fetchMyTeam()); }, 'Team created');
//   const save = async (payload) => { if (await run(async () => { await dispatch(updateMyTeam(payload)).unwrap(); await dispatch(fetchMyTeam()); }, 'Team updated')) setEditing(false); };
//   const remove = async () => { if (await run(() => dispatch(deleteMyTeam()).unwrap(), 'Team deleted')) setConfirmDelete(false); };
//   const kick = async (playerId) => {
//     await run(async () => { await dispatch(removeTeamPlayer(playerId)).unwrap(); await dispatch(fetchMyTeam()); }, 'Player removed');
//     setRemoveId(null);
//   };

//   if (!teamLoaded && teamLoading) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

//   /* ---------- no team yet ---------- */
//   if (teamLoaded && !myTeam) {
//     return (
//       <div className="h-full space-y-4 overflow-y-auto bg-[#f5f4ff] p-3 sm:p-5">
//         <PageHeader />
//         <div className="mx-auto max-w-lg rounded-xl border border-indigo-50 bg-white p-5 shadow-sm">
//           <h2 className="text-lg font-bold text-indigo-950">Create your team</h2>
//           <p className="mb-4 text-xs text-slate-500">You can captain one team. Players join by sending you a request.</p>
//           <TeamForm initial={{ name: '', logoUrl: '' }} submitLabel="Create team" busy={busy} onSubmit={create} />
//         </div>
//       </div>
//     );
//   }
//   if (!myTeam) return null;

//   /* ---------- team page ---------- */
//   const roster = myTeam.players || [];
//   return (
//     <div className="h-full space-y-4 overflow-y-auto bg-[#f5f4ff] p-3 sm:p-5">
//       <PageHeader />

//       <div className="flex flex-col overflow-hidden rounded-xl border border-indigo-50 bg-white shadow-sm lg:flex-row">
//         {/* Team details */}
//         <div className="shrink-0 border-b border-indigo-100 bg-gradient-to-br from-indigo-200/70 via-white via-40% to-white p-4 lg:w-72 lg:border-b-0 lg:border-r">
//           {editing ? (
//             <TeamForm initial={{ name: myTeam.name, logoUrl: myTeam.logoUrl || '' }} submitLabel="Save" busy={busy} onSubmit={save} onCancel={() => setEditing(false)} />
//           ) : (
//             <div className="flex h-full flex-col justify-center gap-4">
//               <div className="flex min-w-0 items-center gap-3">
//                 {myTeam.logoUrl ? <img src={myTeam.logoUrl} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" /> : (
//                   <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-indigo-950 text-lg font-bold text-white">{myTeam.name.slice(0, 2).toUpperCase()}</div>
//                 )}
//                 <div className="min-w-0">
//                   <h2 className="break-words text-base font-extrabold text-indigo-950">{myTeam.name}</h2>
//                   <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600"><Users size={14} className="text-indigo-600" /> {roster.length} / {MAX_ROSTER} Players</p>
//                 </div>
//               </div>

//               {!confirmDelete ? (
//                 <div className="flex gap-2">
//                   <button onClick={() => setEditing(true)} className={plainBtn}><Pencil size={13} /> Update</button>
//                   <button onClick={() => setConfirmDelete(true)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-100"><Trash2 size={13} /> Delete</button>
//                 </div>
//               ) : (
//                 <div className="flex flex-wrap gap-2">
//                   <button onClick={remove} disabled={busy} className="h-8 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white disabled:opacity-60">Yes, delete team</button>
//                   <button onClick={() => setConfirmDelete(false)} className={plainBtn}>No</button>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>

//         {/* Players: every player, scroll sideways */}
//         <div className="min-w-0 flex-1 p-4">
//           <div className="mb-3 flex items-center justify-between gap-2">
//             <h3 className="flex items-center gap-2 text-sm font-bold text-indigo-950"><Users size={18} className="text-indigo-600" fill="currentColor" /> Team Players</h3>
//             <Link to="/dashboard/join-requests" className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"><UserPlus size={13} /> Join requests</Link>
//           </div>

//           {!roster.length ? (
//             <p className="py-8 text-center text-sm text-slate-500">No players yet. Players will appear here once you approve their join requests.</p>
//           ) : (
//             <div className="flex gap-3 overflow-x-auto pb-3 [scrollbar-color:#c7d2fe_transparent] [scrollbar-width:thin]">
//               {roster.map((p) => {
//                 const name = p.userId?.name || 'Player';
//                 return (
//                   <div key={p._id} className="flex w-24 shrink-0 flex-col items-center text-center">
//                     {p.userId?.avatar ? <img src={p.userId.avatar} alt="" className="h-14 w-14 rounded-full object-cover" /> : (
//                       <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">{name.slice(0, 2).toUpperCase()}</div>
//                     )}
//                     <p title={name} className="mt-2 w-full truncate text-xs font-semibold text-slate-800">{name}</p>
//                     <p className="mb-2 w-full truncate text-[11px] text-slate-500">{TYPE_LABEL[p.playerType] || 'Role not set'}</p>
//                     {removeId === p._id ? (
//                       <div className="flex gap-1">
//                         <button onClick={() => kick(p._id)} disabled={busy} className="h-7 rounded-full bg-rose-600 px-2.5 text-[11px] font-semibold text-white disabled:opacity-60">Yes</button>
//                         <button onClick={() => setRemoveId(null)} className="h-7 rounded-full border border-slate-200 px-2.5 text-[11px] text-slate-600">No</button>
//                       </div>
//                     ) : (
//                       <button onClick={() => setRemoveId(p._id)} aria-label={`Remove ${name}`} className="inline-flex h-7 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-100"><Trash2 size={11} /> Remove</button>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }