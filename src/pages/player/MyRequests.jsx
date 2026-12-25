// import { useEffect, useState } from 'react';
// import toast from 'react-hot-toast';
// import { RefreshCw } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchMyRequests, cancelJoinRequest } from '../../store/action/membership.action';

// const STATUS_STYLE = {
//   pending:   'bg-amber-50 text-amber-700',
//   approved:  'bg-emerald-50 text-emerald-700',
//   rejected:  'bg-rose-50 text-rose-700',
//   cancelled: 'bg-slate-100 text-slate-500',
// };

// export default function MyRequests() {
//   const dispatch = useAppDispatch();
//   const { myRequests, requestsLoading } = useAppSelector((s) => s.membership);
//   const [busyId, setBusyId] = useState(null);

//   useEffect(() => { dispatch(fetchMyRequests()); }, []);

//   const cancel = async (id) => {
//     setBusyId(id);
//     try {
//       await dispatch(cancelJoinRequest(id)).unwrap();
//       toast.success('Request cancelled');
//       dispatch(fetchMyRequests());
//     } catch (msg) {
//       toast.error(typeof msg === 'string' ? msg : 'Could not cancel');
//     } finally {
//       setBusyId(null);
//     }
//   };

//   return (
//     <div className="h-full overflow-y-auto p-4 sm:p-6">
//       <div className="mb-5 flex items-center justify-between">
//         <div>
//           <h1 className="text-xl font-bold text-slate-800">My join requests</h1>
//           <p className="text-sm text-slate-500">Track the teams you asked to join.</p>
//         </div>
//         <button onClick={() => dispatch(fetchMyRequests())} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
//           <RefreshCw size={14} className={requestsLoading ? 'animate-spin' : ''} /> Refresh
//         </button>
//       </div>

//       {!myRequests.length ? (
//         <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
//           {requestsLoading ? 'Loading...' : 'You have not sent any requests yet.'}
//         </div>
//       ) : (
//         <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
//           {myRequests.map((r) => (
//             <div key={r._id} className="flex items-center justify-between gap-3 p-4">
//               <div className="min-w-0">
//                 <p className="font-semibold text-slate-800 truncate">{r.teamId?.name || 'Team removed'}</p>
//                 <p className="text-xs text-slate-500">Sent {new Date(r.createdAt).toLocaleDateString()}</p>
//               </div>
//               <div className="flex items-center gap-3 shrink-0">
//                 <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[r.status] || ''}`}>{r.status}</span>
//                 {r.status === 'pending' && (
//                   <button
//                     onClick={() => cancel(r._id)}
//                     disabled={busyId === r._id}
//                     className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50"
//                   >
//                     {busyId === r._id ? '...' : 'Cancel'}
//                   </button>
//                 )}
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
import { RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyRequests, cancelMyRequest } from '../../store/action/group.action';
import { errMsg, ROLE_LABEL } from '../../utils/errMsg';

const STATUS_STYLE = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700',
  cancelled: 'bg-slate-100 text-slate-500',
};

// requests I sent to captains / organizers
export default function MyRequests() {
  const dispatch = useAppDispatch();
  const { myRequests, requestsLoading } = useAppSelector((s) => s.group);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { dispatch(fetchMyRequests()); }, []);

  const cancel = async (id) => {
    setBusyId(id);
    try {
      await dispatch(cancelMyRequest(id)).unwrap();
      toast.success('Request cancelled');
      dispatch(fetchMyRequests());
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">My requests</h1>
          <p className="text-sm text-slate-500">Groups you asked to join.</p>
        </div>
        <button onClick={() => dispatch(fetchMyRequests())} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
          <RefreshCw size={14} className={requestsLoading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {!myRequests.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {requestsLoading ? 'Loading...' : 'You have not sent any requests yet.'}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {myRequests.map((r) => (
            <div key={r._id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 truncate">{r.ownerId?.name || 'Group'}</p>
                <p className="text-xs text-slate-500">{ROLE_LABEL[r.ownerId?.role] || ''} · sent {new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[r.status] || ''}`}>{r.status}</span>
                {r.status === 'pending' && (
                  <button onClick={() => cancel(r._id)} disabled={busyId === r._id}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                    {busyId === r._id ? '...' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}