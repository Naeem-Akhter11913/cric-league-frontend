// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import toast from 'react-hot-toast';
// import { LogOut, Users } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchTeamDetail, leaveTeam } from '../../store/action/membership.action';
// import { clearTeamDetail } from '../../store/Slice/membershipSlice';
// import { getMyProfile } from '../../store/action/player.action';

// const idOf = (v) => (v && typeof v === 'object' ? v._id : v);
// const TYPE_LABEL = { batter: 'Batter', bowler: 'Bowler', all_rounder: 'All-rounder', wicket_keeper: 'Wicket-keeper' };

// export default function PlayerTeam() {
//   const dispatch = useAppDispatch();
//   const profile = useAppSelector((s) => s.players.profile);
//   const profileLoading = useAppSelector((s) => s.players.loading);
//   const { teamDetail, detailLoading } = useAppSelector((s) => s.membership);
//   const [confirming, setConfirming] = useState(false);
//   const [leaving, setLeaving] = useState(false);

//   useEffect(() => { dispatch(getMyProfile()); return () => dispatch(clearTeamDetail()); }, []);

//   const teamId = idOf(profile?.currentTeam);
//   useEffect(() => { if (teamId) dispatch(fetchTeamDetail(teamId)); }, [teamId]);

//   const doLeave = async () => {
//     setLeaving(true);
//     try {
//       await dispatch(leaveTeam()).unwrap();
//       toast.success('You left the team');
//       dispatch(clearTeamDetail());
//       dispatch(getMyProfile());
//     } catch (msg) {
//       toast.error(typeof msg === 'string' ? msg : 'Could not leave the team');
//     } finally {
//       setLeaving(false);
//       setConfirming(false);
//     }
//   };

//   if (!profile && profileLoading) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

//   if (!teamId) {
//     return (
//       <div className="h-full overflow-y-auto p-4 sm:p-6">
//         <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
//           <Users className="mx-auto mb-3 text-slate-400" />
//           <p className="font-semibold text-slate-700">You are not in a team yet</p>
//           <p className="text-sm text-slate-500 mb-4">Find a team and send a join request.</p>
//           <Link to="/dashboard/find-teams" className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Find teams</Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="h-full overflow-y-auto p-4 sm:p-6">
//       {detailLoading && !teamDetail ? (
//         <p className="text-sm text-slate-500">Loading team...</p>
//       ) : teamDetail && (
//         <>
//           <div className="mb-5 flex items-center justify-between gap-3">
//             <div className="flex items-center gap-3 min-w-0">
//               {teamDetail.logoUrl ? (
//                 <img src={teamDetail.logoUrl} alt="" className="h-14 w-14 rounded-xl object-cover" />
//               ) : (
//                 <div className="h-14 w-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg font-bold">
//                   {teamDetail.name.slice(0, 2).toUpperCase()}
//                 </div>
//               )}
//               <div className="min-w-0">
//                 <h1 className="text-xl font-bold text-slate-800 truncate">{teamDetail.name}</h1>
//                 <p className="text-sm text-slate-500">{teamDetail.players?.length || 0} players</p>
//               </div>
//             </div>

//             {!confirming ? (
//               <button onClick={() => setConfirming(true)} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
//                 <LogOut size={14} /> Leave team
//               </button>
//             ) : (
//               <div className="flex items-center gap-2">
//                 <span className="text-sm text-slate-600">Leave this team?</span>
//                 <button onClick={doLeave} disabled={leaving} className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm text-white disabled:opacity-60">{leaving ? '...' : 'Yes, leave'}</button>
//                 <button onClick={() => setConfirming(false)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">No</button>
//               </div>
//             )}
//           </div>

//           <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
//             {(teamDetail.players || []).map((p) => (
//               <div key={p._id} className="flex items-center justify-between gap-3 p-4">
//                 <div className="flex items-center gap-3 min-w-0">
//                   <div className="h-9 w-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-semibold">
//                     {(p.userId?.name || '?').slice(0, 2).toUpperCase()}
//                   </div>
//                   <p className="font-medium text-slate-800 truncate">
//                     {p.userId?.name || 'Player'}
//                     {String(p._id) === String(profile?._id) && <span className="ml-2 text-xs text-indigo-600">(you)</span>}
//                   </p>
//                 </div>
//                 <span className="text-xs text-slate-500">{TYPE_LABEL[p.playerType] || '—'}</span>
//               </div>
//             ))}
//           </div>
//         </>
//       )}
//     </div>
//   );
// }
