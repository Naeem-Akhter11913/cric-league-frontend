import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyRegistrations, withdrawTeam, errMsg } from '../../store/action/captain.action';

const STYLE = {
  pending: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700', withdrawn: 'bg-slate-100 text-slate-500',
};
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '—');

export default function MyRegistrations() {
  const dispatch = useAppDispatch();
  const { registrations, registrationsLoading } = useAppSelector((s) => s.captain);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { dispatch(fetchMyRegistrations()); }, []);

  const withdraw = async (entry) => {
    setBusyId(entry._id);
    try {
      await dispatch(withdrawTeam({ tournamentId: entry.tournamentId._id })).unwrap();
      toast.success('Entry withdrawn');
      dispatch(fetchMyRegistrations());
    } catch (e) { toast.error(errMsg(e)); }   // e.g. matches already scheduled
    finally { setBusyId(null); }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">My registrations</h1>
          <p className="text-sm text-slate-500">Your team's entries and the organizer's decision.</p>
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
                  <p className="font-semibold text-slate-800 truncate">{t.name || 'Tournament'}</p>
                  <p className="text-xs text-slate-500">Starts {fmt(t.startDate)} · {r.players?.length || 0} players in squad</p>
                  {r.approvalStatus === 'rejected' && r.rejectionReason && (
                    <p className="mt-1 text-sm text-rose-600">Reason: {r.rejectionReason}</p>
                  )}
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
