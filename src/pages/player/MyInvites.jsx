// import { useEffect, useState } from 'react';
// import toast from 'react-hot-toast';
// import { Check, X, Users } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchMyInvites, acceptInvite, declineInvite } from '../../store/action/membership.action';
// import { getMyProfile } from '../../store/action/player.action';

// const errText = (e) => (typeof e === 'string' ? e : 'Something went wrong');

// export default function MyInvites() {
//   const dispatch = useAppDispatch();
//   const { myInvites, invitesLoading } = useAppSelector((s) => s.membership);
//   const [busyId, setBusyId] = useState(null);

//   useEffect(() => { dispatch(fetchMyInvites({ status: 'pending' })); }, []);

//   const answer = async (id, thunk, okMsg) => {
//     setBusyId(id);
//     try {
//       const res = await dispatch(thunk(id)).unwrap();
//       toast.success(res?.message || okMsg);
//       dispatch(getMyProfile()); // currentTeam may have changed
//     } catch (e) {
//       toast.error(errText(e)); // e.g. "Player is already in a team"
//     } finally {
//       setBusyId(null);
//       dispatch(fetchMyInvites({ status: 'pending' }));
//     }
//   };

//   return (
//     <div className="h-full overflow-y-auto p-4 sm:p-6">
//       <div className="mb-5">
//         <h1 className="text-xl font-bold text-slate-800">Team invitations</h1>
//         <p className="text-sm text-slate-500">Captains who want you in their team. Accepting adds you to that team.</p>
//       </div>

//       {!myInvites.length ? (
//         <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
//           {invitesLoading ? 'Loading...' : 'No pending invitations.'}
//         </div>
//       ) : (
//         <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
//           {myInvites.map((inv) => (
//             <div key={inv._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
//               <div className="flex items-center gap-3 min-w-0">
//                 {inv.teamId?.logoUrl ? (
//                   <img src={inv.teamId.logoUrl} alt="" className="h-11 w-11 rounded-xl object-cover" />
//                 ) : (
//                   <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
//                     {(inv.teamId?.name || '?').slice(0, 2).toUpperCase()}
//                   </div>
//                 )}
//                 <div className="min-w-0">
//                   <p className="font-semibold text-slate-800 truncate">{inv.teamId?.name || 'Team'}</p>
//                   <p className="text-xs text-slate-500 flex items-center gap-1"><Users size={12} /> {inv.teamId?.playerCount ?? 0} players · {new Date(inv.createdAt).toLocaleDateString()}</p>
//                   {inv.message && <p className="mt-1 text-sm text-slate-600">“{inv.message}”</p>}
//                 </div>
//               </div>
//               <div className="flex items-center gap-2">
//                 <button onClick={() => answer(inv._id, acceptInvite, 'You joined the team')} disabled={busyId === inv._id}
//                   className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-60"><Check size={14} /> Accept</button>
//                 <button onClick={() => answer(inv._id, declineInvite, 'Invitation declined')} disabled={busyId === inv._id}
//                   className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60"><X size={14} /> Decline</button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }


import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, X, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyInvites, acceptInvite, declineInvite, fetchMyGroup } from '../../store/action/group.action';
import { getMyProfile } from '../../store/action/player.action';
import { errMsg, ROLE_LABEL } from '../../utils/errMsg';

// invitations from captains / organizers
export default function MyInvites() {
  const dispatch = useAppDispatch();
  const { myInvites, invitesLoading } = useAppSelector((s) => s.group);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { dispatch(fetchMyInvites({ status: 'pending' })); }, []);

  const answer = async (id, thunk, okMsg) => {
    setBusyId(id);
    try {
      const res = await dispatch(thunk(id)).unwrap();
      toast.success(res?.message || okMsg);
      dispatch(getMyProfile());
      dispatch(fetchMyGroup());
    } catch (e) {
      toast.error(errMsg(e)); // e.g. "Player already belongs to a group"
    } finally {
      setBusyId(null);
      dispatch(fetchMyInvites({ status: 'pending' }));
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-800">Invitations</h1>
        <p className="text-sm text-slate-500">Captains and organizers who want you in their group. You can be in one group at a time.</p>
      </div>

      {!myInvites.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {invitesLoading ? 'Loading...' : 'No pending invitations.'}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {myInvites.map((inv) => (
            <div key={inv._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Users size={20} /></div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{inv.ownerId?.name || 'Group'}</p>
                  <p className="text-xs text-slate-500">{ROLE_LABEL[inv.ownerId?.role] || ''} · {new Date(inv.createdAt).toLocaleDateString()}</p>
                  {inv.message && <p className="mt-1 text-sm text-slate-600">“{inv.message}”</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => answer(inv._id, acceptInvite, 'You joined the group')} disabled={busyId === inv._id}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-60"><Check size={14} /> Accept</button>
                <button onClick={() => answer(inv._id, declineInvite, 'Invitation declined')} disabled={busyId === inv._id}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60"><X size={14} /> Decline</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}