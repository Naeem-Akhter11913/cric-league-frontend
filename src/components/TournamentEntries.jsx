import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Plus, X } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import EntryModal from '../pages/EntryModal';

// Organizer panel: team entries of ONE tournament.  <TournamentEntries tournament={row} onClose={...} />
const TABS = ['pending', 'approved', 'rejected', 'withdrawn'];
const STYLE = {
  pending: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700', withdrawn: 'bg-slate-100 text-slate-500',
};
const msgOf = (e, fb) => e?.response?.data?.message || fb;

export default function TournamentEntries({ tournament, onClose, onChanged }) {
  const [tab, setTab] = useState('pending');
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ approved: 0, maxTeams: tournament.maxTeams });
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/tournaments/${tournament._id}/registrations`, { params: { status: tab } });
      setItems(res.data.data.items || []);
      setMeta({ approved: res.data.data.approved, maxTeams: res.data.data.maxTeams });
    } catch (e) {
      toast.error(msgOf(e, 'Failed to load entries'));
    } finally {
      setLoading(false);
    }
  }, [tournament._id, tab]);

  useEffect(() => { load(); }, [load]);

  const review = async (entry, action) => {
    setBusyId(entry._id);
    try {
      await axiosInstance.patch(`/tournaments/${tournament._id}/registrations/${entry._id}`, {
        action,
        ...(action === 'reject' && reason.trim() && { reason: reason.trim() }),
      });
      toast.success(action === 'approve' ? `${entry.teamId?.name} approved` : `${entry.teamId?.name} rejected`);
      setRejectingId(null);
      setReason('');
      await load();
      onChanged?.(); // lets the tournament list refresh its team count
    } catch (e) {
      toast.error(msgOf(e, 'Action failed')); // e.g. "This tournament already has 16 approved teams"
    } finally {
      setBusyId(null);
    }
  };

  const canAddOwn = ['draft', 'registration_open', 'upcoming'].includes(tournament.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
          <div>
            <h3 className="font-semibold text-slate-800">Team entries</h3>
            <p className="text-xs text-slate-500">{tournament.name} · {meta.approved} / {meta.maxTeams} teams approved</p>
          </div>
          <div className="flex items-center gap-3">
            {canAddOwn && (
              <button onClick={() => setAdding(true)} className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50">
                <Plus size={13} /> Add my team
              </button>
            )}
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
          </div>
        </div>

        <div className="flex gap-1 border-b border-slate-100 px-4 pt-3">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`rounded-t-lg px-3 py-2 text-sm capitalize ${tab === t ? 'border-b-2 border-indigo-600 font-medium text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>{t}</button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {!items.length ? (
            <p className="p-10 text-center text-sm text-slate-500">{loading ? 'Loading...' : `No ${tab} entries.`}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((e) => (
                <div key={e._id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{e.teamId?.name || 'Team'}</p>
                      <p className="text-xs text-slate-500">
                        Owner: {e.registeredBy?.name || '—'}{e.registeredBy?.phone ? ` · ${e.registeredBy.phone}` : ''}
                      </p>
                      <p className="text-xs text-slate-500">{e.players?.length || 0} players · applied {new Date(e.createdAt).toLocaleDateString()}</p>
                      {e.rejectionReason && <p className="mt-1 text-xs text-rose-600">Reason: {e.rejectionReason}</p>}
                    </div>
                    {tab === 'pending' ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => review(e, 'approve')} disabled={busyId === e._id}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-500 disabled:opacity-60"><Check size={14} /> Approve</button>
                        <button onClick={() => { setRejectingId(rejectingId === e._id ? null : e._id); setReason(''); }} disabled={busyId === e._id}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"><X size={14} /> Reject</button>
                      </div>
                    ) : (
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STYLE[e.approvalStatus]}`}>{e.approvalStatus}</span>
                    )}
                  </div>

                  {rejectingId === e._id && (
                    <div className="mt-3 flex gap-2">
                      <input value={reason} onChange={(ev) => setReason(ev.target.value)} maxLength={300} placeholder="Reason (optional)"
                        className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                      <button onClick={() => review(e, 'reject')} disabled={busyId === e._id}
                        className="rounded-lg bg-rose-600 px-3 text-sm text-white disabled:opacity-60">Confirm reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {adding && (
        <EntryModal
          tournament={tournament}
          onClose={() => setAdding(false)}
          onDone={() => { setTab('approved'); load(); onChanged?.(); }}
        />
      )}
    </div>
  );
}