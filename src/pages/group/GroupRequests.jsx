import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchIncoming, approveRequest, rejectRequest, fetchMembers } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';

const TABS = ['pending', 'approved', 'rejected'];

// Players who asked to join MY group (captain + organizer)
export default function GroupRequests() {
  const dispatch = useAppDispatch();
  const { incoming, incomingLoading } = useAppSelector((s) => s.group);
  const [tab, setTab] = useState('pending');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { dispatch(fetchIncoming({ status: tab })); }, [tab]);

  const decide = async (id, thunk, okMsg) => {
    setBusyId(id);
    try {
      await dispatch(thunk(id)).unwrap();
      toast.success(okMsg);
    } catch (e) {
      toast.error(errMsg(e)); // e.g. "Player already belongs to a group"
    } finally {
      setBusyId(null);
      dispatch(fetchIncoming({ status: tab }));
      dispatch(fetchMembers({ limit: 1 }));
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-800">Join requests</h1>
        <p className="text-sm text-slate-500">Players who asked to join your group.</p>
      </div>

      <div className="mb-4 inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-md px-4 py-1.5 text-sm capitalize transition ${tab === t ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{t}</button>
        ))}
      </div>

      {!incoming.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {incomingLoading ? 'Loading...' : `No ${tab} requests.`}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {incoming.map((r) => {
            const p = r.playerId || {};
            return (
              <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{p.userId?.name || 'Player'}</p>
                  <p className="text-xs text-slate-500">
                    {TYPE_LABEL[p.playerType] || 'Role not set'}
                    {p.battingStyle ? ` · ${p.battingStyle.replace('_', ' ')}` : ''}
                    {p.bowlingStyle ? ` · ${p.bowlingStyle}` : ''}
                    {p.personalInfo?.city ? ` · ${p.personalInfo.city}` : ''}
                  </p>
                  {r.message && <p className="mt-1 text-sm text-slate-600">“{r.message}”</p>}
                  <p className="mt-1 text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                {tab === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button onClick={() => decide(r._id, approveRequest, 'Player added to your group')} disabled={busyId === r._id}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-60"><Check size={14} /> Approve</button>
                    <button onClick={() => decide(r._id, rejectRequest, 'Request rejected')} disabled={busyId === r._id}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60"><X size={14} /> Reject</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}