import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, MapPin, RefreshCw } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';

// Captain: matches of MY teams.  Player: matches of the teams of MY group.  (An outsider sees nothing.)
const GROUPS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'live', label: 'Live' },
  { value: 'completed', label: 'Completed' },
];
const STATUS_STYLE = {
  scheduled: 'bg-blue-50 text-blue-700', toss_done: 'bg-blue-50 text-blue-700',
  live: 'bg-rose-50 text-rose-700', innings_break: 'bg-amber-50 text-amber-700',
  completed: 'bg-emerald-50 text-emerald-700',
};
const STATUS_LABEL = { scheduled: 'Scheduled', toss_done: 'Toss done', live: 'LIVE', innings_break: 'Innings break', completed: 'Completed' };
const PAGE_SIZE = 20;

export default function MyMatches() {
  const [group, setGroup] = useState('upcoming');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axiosInstance.get('/matches/visible', { params: { group, page, limit: PAGE_SIZE } });
      setData(r.data.data);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load matches');
    } finally {
      setLoading(false);
    }
  }, [group, page]);
  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil((data.total || 0) / PAGE_SIZE));
  const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Matches</h1>
          <p className="text-sm text-slate-500">Matches of your teams. Only your group sees upcoming matches.</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="mb-4 inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {GROUPS.map((g) => (
          <button key={g.value} onClick={() => { setGroup(g.value); setPage(1); }}
            className={`rounded-md px-4 py-1.5 text-sm transition ${group === g.value ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{g.label}</button>
        ))}
      </div>

      {!data.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {loading ? 'Loading...' : `No ${group} matches.`}
        </div>
      ) : (
        <div className="space-y-3">
          {data.items.map((m) => (
            <div key={m._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-slate-800">{m.teamA?.name} <span className="font-normal text-slate-400">vs</span> {m.teamB?.name}</p>
                <div className="flex items-center gap-2">
                  {m.inSquad && <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">You are in the squad</span>}
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[m.status] || 'bg-slate-100 text-slate-600'}`}>{STATUS_LABEL[m.status] || m.status}</span>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {fmt(m.scheduledAt)}</span>
                {m.venue && <span className="inline-flex items-center gap-1"><MapPin size={12} /> {m.venue}</span>}
                <span>{m.tournament}{m.format ? ` · ${m.format}` : ''}{m.overs ? ` · ${m.overs} overs` : ''}</span>
              </div>
              {m.result?.summary && <p className="mt-2 text-sm text-slate-700">{m.result.summary}</p>}
              {['live', 'innings_break', 'completed'].includes(m.status) && (
                <Link to={`/liveScores?match=${m._id}`} className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
                  {m.status === 'completed' ? 'View scorecard' : 'Watch live'}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Previous</button>
          <span className="text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}