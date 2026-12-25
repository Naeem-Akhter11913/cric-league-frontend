// import { useEffect, useState } from 'react';
// import toast from 'react-hot-toast';
// import {
//   Check, X, Users, Clock, CheckCircle2, MapPin, CalendarDays, Star, Hand,
//   ChevronLeft, ChevronRight,
// } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchIncomingRequests, approveJoinRequest, rejectJoinRequest } from '../../store/action/membership.action';
// import { fetchMyTeam, errMsg } from '../../store/action/captain.action';

// const PAGE_SIZE = 10;
// const MAX_ROSTER = 25;

// const BatIcon = ({ size = 16, className = '' }) => (
//   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" className={className} aria-hidden="true">
//     <path d="M6 18 15.5 8.5" strokeWidth="5.5" />
//     <path d="m17 7 4-4" strokeWidth="2.5" />
//   </svg>
// );

// const BallIcon = ({ size = 16, className = '' }) => (
//   <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
//     <circle cx="12" cy="12" r="10" fill="currentColor" />
//     <path d="M7 19C9 12 12 9 19 7M5 16C7 10 10 7 16 5" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
//   </svg>
// );

// const TABS = [
//   { value: 'pending', label: 'Pending', Icon: Clock },
//   { value: 'approved', label: 'Approved', Icon: CheckCircle2 },
//   { value: 'rejected', label: 'Rejected', Icon: X },
// ];

// const ROLE = {
//   batter: { label: 'Batter', Icon: BatIcon, badge: 'bg-violet-100 text-violet-700', tint: 'from-violet-100' },
//   bowler: { label: 'Bowler', Icon: BallIcon, badge: 'bg-emerald-100 text-emerald-700', tint: 'from-emerald-50' },
//   wicket_keeper: { label: 'Wicket-keeper', Icon: Hand, badge: 'bg-orange-100 text-orange-700', tint: 'from-orange-50' },
//   all_rounder: { label: 'All-rounder', Icon: Star, badge: 'bg-violet-100 text-violet-700', tint: 'from-violet-100' },
// };

// const pretty = (v) => (v ? v.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'N/A');

// const timeAgo = (date) => {
//   const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
//   if (Number.isNaN(mins)) return '';
//   if (mins < 1) return 'Just now';
//   if (mins < 60) return `${mins} min ago`;
//   const hours = Math.floor(mins / 60);
//   if (hours < 24) return `${hours} hr ago`;
//   const days = Math.floor(hours / 24);
//   return `${days} day${days > 1 ? 's' : ''} ago`;
// };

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

// const Avatar = ({ src, name, online }) => {
//   const [failed, setFailed] = useState(false);
//   return (
//     <div className="relative shrink-0">
//       {src && !failed ? (
//         <img src={src} alt={name} onError={() => setFailed(true)} className="h-14 w-14 rounded-full object-cover ring-2 ring-indigo-200" />
//       ) : (
//         <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-sm font-bold text-indigo-600 ring-2 ring-indigo-200">
//           {name.slice(0, 2).toUpperCase()}
//         </div>
//       )}
//       {online && <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" title="Online" />}
//     </div>
//   );
// };

// const StyleBox = ({ Icon, title, value }) => (
//   <div className="flex items-start gap-2 rounded-lg bg-indigo-50/70 px-3 py-2">
//     <Icon size={15} className="mt-0.5 shrink-0 text-slate-500" />
//     <div className="min-w-0">
//       <p className="text-[11px] text-slate-500">{title}</p>
//       <p className="break-words text-xs font-medium text-slate-800">{value}</p>
//     </div>
//   </div>
// );

// export default function JoinRequests() {
//   const dispatch = useAppDispatch();
//   const { incoming, incomingLoading } = useAppSelector((s) => s.membership);
//   const { myTeam } = useAppSelector((s) => s.captain);
//   const [tab, setTab] = useState('pending');
//   const [busyId, setBusyId] = useState(null);
//   const [page, setPage] = useState(1);
//   const [loaded, setLoaded] = useState({ tab: null, ok: false });
//   const [counts, setCounts] = useState({});

//   const load = async (status) => {
//     const res = await dispatch(fetchIncomingRequests({ status }));
//     setLoaded({ tab: status, ok: res.meta?.requestStatus === 'fulfilled' });
//   };

//   useEffect(() => { setPage(1); load(tab); }, [tab]);
//   useEffect(() => { dispatch(fetchMyTeam()); }, []);

//   // Each tab's count is remembered once that tab has been loaded
//   useEffect(() => {
//     if (loaded.ok && loaded.tab === tab && !incomingLoading) {
//       setCounts((c) => ({ ...c, [tab]: incoming.length }));
//     }
//   }, [incoming, incomingLoading, loaded, tab]);

//   const decide = async (id, thunk, okMsg) => {
//     setBusyId(id);
//     try {
//       await dispatch(thunk(id)).unwrap();
//       toast.success(okMsg);
//       // forget the other tabs' counts, they are now out of date
//       setCounts((c) => ({ pending: c.pending }));
//     } catch (e) {
//       toast.error(errMsg(e));   // e.g. "Player is already in a team"
//     } finally {
//       setBusyId(null);
//       load(tab);
//       dispatch(fetchMyTeam());  // roster may have changed
//     }
//   };

//   // don't show the previous tab's rows while the new tab is loading
//   const list = loaded.tab === tab ? incoming : [];
//   const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
//   const current = Math.min(page, totalPages);
//   const rows = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
//   const pageBtn = 'flex h-8 w-8 items-center justify-center rounded-full border border-indigo-100 bg-white text-xs font-semibold text-slate-700 disabled:opacity-40';

//   return (
//     <div className="h-full overflow-y-auto bg-[#f5f4ff] p-3 sm:p-5">
//       {/* Header */}
//       <div className="relative mb-3 overflow-hidden rounded-xl bg-gradient-to-r from-[#f5f4ff] to-[#e4e0ff] p-4 sm:p-5">
//         <HeaderArt />
//         <div className="relative flex items-center gap-3">
//           <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b3df5] to-[#3b1fd6] text-white ring-4 ring-indigo-200/70">
//             <Users size={24} fill="currentColor" />
//             {counts.pending > 0 && (
//               <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold">{counts.pending}</span>
//             )}
//           </div>
//           <div>
//             <h1 className="text-xl font-extrabold text-indigo-950 sm:text-2xl">Join Requests</h1>
//             <p className="text-xs text-slate-600 sm:text-sm">Players who asked to join your team.</p>
//           </div>
//         </div>

//         <div className="relative mt-4 flex flex-wrap gap-2">
//           {TABS.map(({ value, label, Icon }) => (
//             <button key={value} onClick={() => setTab(value)} aria-pressed={tab === value}
//               className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition ${tab === value
//                 ? 'border-transparent bg-gradient-to-b from-[#5b3df5] to-[#3b1fd6] text-white shadow-sm'
//                 : 'border-indigo-100 bg-white text-slate-600 hover:bg-indigo-50'}`}>
//               <Icon size={14} /> {label}{counts[value] !== undefined && ` (${counts[value]})`}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Requests */}
//       {!rows.length ? (
//         <div className="rounded-xl border border-dashed border-indigo-200 bg-white p-10 text-center text-sm text-slate-500">
//           {incomingLoading || loaded.tab !== tab ? 'Loading...' : `No ${tab} requests.`}
//         </div>
//       ) : (
//         <div className="space-y-2.5">
//           {rows.map((r) => {
//             const p = r.playerId || {};
//             const name = p.userId?.name || 'Player';
//             const role = ROLE[p.playerType];
//             const city = p.personalInfo?.city;
//             return (
//               <div key={r._id} className="flex flex-wrap items-center gap-3 rounded-xl border border-indigo-50 bg-white p-3 shadow-sm">
//                 {/* Player */}
//                 <div className={`flex min-w-0 flex-[6_1_230px] items-center gap-3 rounded-lg bg-gradient-to-r ${role?.tint || 'from-slate-100'} to-transparent to-40% p-1`}>
//                   <Avatar src={p.userId?.avatar} name={name} online={p.userId?.isOnline} />
//                   <div className="min-w-0">
//                     <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
//                       <p className="max-w-full truncate text-sm font-bold text-slate-900">{name}</p>
//                       <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${role?.badge || 'bg-slate-100 text-slate-600'}`}>
//                         {role && <role.Icon size={11} />}
//                         {role?.label || 'Role not set'}
//                       </span>
//                     </div>
//                     {city && <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={12} /> {city}</p>}
//                     <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
//                       <CalendarDays size={12} /> Requested: {new Date(r.createdAt).toLocaleDateString()}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Styles */}
//                 <div className="grid flex-[6_1_250px] grid-cols-2 gap-2">
//                   <StyleBox Icon={BatIcon} title="Playing Style" value={pretty(p.battingStyle)} />
//                   <StyleBox Icon={BallIcon} title="Bowling Style" value={pretty(p.bowlingStyle)} />
//                 </div>

//                 {/* Message */}
//                 <div className="min-w-0 flex-[4_1_180px] rounded-lg bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900">
//                   <p className="flex items-start gap-2">
//                     <Users size={14} className="mt-0.5 shrink-0 text-indigo-500" />
//                     <span className="break-words">{r.message ? `“${r.message}”` : 'Wants to join your team'}</span>
//                   </p>
//                   <p className="mt-1 flex items-center gap-2 text-slate-500"><Clock size={13} /> {timeAgo(r.createdAt)}</p>
//                 </div>

//                 {/* Actions: stacked in a wide row, side by side once they wrap */}
//                 {tab === 'pending' && (
//                   <div className="flex flex-[1_1_110px] flex-wrap gap-2">
//                     <button onClick={() => decide(r._id, approveJoinRequest, 'Player added to your team')} disabled={busyId === r._id}
//                       className="inline-flex h-8 flex-[1_1_100px] items-center justify-center gap-1.5 rounded-full bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60">
//                       <Check size={14} /> Approve
//                     </button>
//                     <button onClick={() => decide(r._id, rejectJoinRequest, 'Request rejected')} disabled={busyId === r._id}
//                       className="inline-flex h-8 flex-[1_1_100px] items-center justify-center gap-1.5 rounded-full border border-indigo-300 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60">
//                       <X size={14} /> Reject
//                     </button>
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* Footer */}
//       <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
//         <div className="flex flex-wrap gap-2 text-xs font-semibold">
//           {counts.pending !== undefined && (
//             <span className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-indigo-700">
//               <Users size={14} /> {counts.pending} Pending Request{counts.pending === 1 ? '' : 's'}
//             </span>
//           )}
//           {myTeam && (
//             <span className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-slate-700">
//               <Users size={14} /> Team Size: {myTeam.players?.length || 0} / {MAX_ROSTER}
//             </span>
//           )}
//         </div>

//         {totalPages > 1 && (
//           <nav className="flex flex-wrap gap-1.5" aria-label="Pagination">
//             <button onClick={() => setPage(current - 1)} disabled={current === 1} className={pageBtn} aria-label="Previous page"><ChevronLeft size={14} /></button>
//             {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
//               <button key={n} onClick={() => setPage(n)} aria-current={n === current ? 'page' : undefined}
//                 className={n === current ? 'h-8 w-8 rounded-full bg-[#4a2ce6] text-xs font-semibold text-white' : pageBtn}>{n}</button>
//             ))}
//             <button onClick={() => setPage(current + 1)} disabled={current === totalPages} className={pageBtn} aria-label="Next page"><ChevronRight size={14} /></button>
//           </nav>
//         )}
//       </div>
//     </div>
//   );
// }
