import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchFreeAgents } from '../../store/action/captain.action';

const PAGE_SIZE = 20;
const TYPES = [
  { value: '', label: 'All' }, { value: 'batter', label: 'Batters' }, { value: 'bowler', label: 'Bowlers' },
  { value: 'all_rounder', label: 'All-rounders' }, { value: 'wicket_keeper', label: 'Keepers' },
];
const TYPE_LABEL = { batter: 'Batter', bowler: 'Bowler', all_rounder: 'All-rounder', wicket_keeper: 'Wicket-keeper' };

// Scouting list: free agents only. Players join by sending a request (there is no "invite" yet).
export default function FindPlayers() {
  const dispatch = useAppDispatch();
  const { players, playersLoading } = useAppSelector((s) => s.captain);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchFreeAgents({ search: query || undefined, playerType: type || undefined, page, limit: PAGE_SIZE }));
  }, [query, type, page]);

  const totalPages = Math.max(1, Math.ceil((players.total || 0) / PAGE_SIZE));

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Free agents</h1>
          <p className="text-sm text-slate-500">Players without a team. They join by sending your team a request.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search players..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button key={t.value} onClick={() => { setType(t.value); setPage(1); }}
            className={`rounded-full border px-3 py-1 text-sm transition ${type === t.value ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{t.label}</button>
        ))}
      </div>

      {!players.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {playersLoading ? 'Loading...' : 'No free agents match your search.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {players.items.map((p) => (
            <div key={p._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold">{(p.userId?.name || '?').slice(0, 2).toUpperCase()}</div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{p.userId?.name || 'Player'}</p>
                  <p className="text-xs text-slate-500">{TYPE_LABEL[p.playerType] || 'Role not set'}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                {p.battingStyle && <span className="rounded-full bg-slate-100 px-2 py-1">Bat: {p.battingStyle.replace('_', ' ')}</span>}
                {p.bowlingStyle && <span className="rounded-full bg-slate-100 px-2 py-1">Bowl: {p.bowlingStyle}</span>}
                {p.isWicketKeeper && <span className="rounded-full bg-slate-100 px-2 py-1">Keeper</span>}
                {p.personalInfo?.city && <span className="rounded-full bg-slate-100 px-2 py-1">{p.personalInfo.city}</span>}
              </div>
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
