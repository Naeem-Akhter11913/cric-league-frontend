import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Shirt, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTeams, createTeam } from '../../store/action/teams.action';
import { errMsg } from '../../utils/errMsg';

const inputCls = 'w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';

// Captain + organizer: my teams. A team is a squad picked from MY group, and it is private to my group.
export default function TeamsList() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { list, listLoaded, listLoading } = useAppSelector((s) => s.teams);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { dispatch(fetchTeams()); }, []);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await dispatch(createTeam({ name: name.trim(), ...(logoUrl.trim() && { logoUrl: logoUrl.trim() }) })).unwrap();
      toast.success('Team created. Now pick its players.');
      navigate(`/dashboard/teams/${res.data._id}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">My teams <span className="text-slate-400 font-normal">({list.length})</span></h1>
          <p className="text-sm text-slate-500">Create several teams from your group. Teams are private: only your group can see them.</p>
        </div>
        {!creating && (
          <button onClick={() => setCreating(true)} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
            <Plus size={16} /> New team
          </button>
        )}
      </div>

      {creating && (
        <form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-700">New team</h2>
            <button type="button" onClick={() => setCreating(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="block text-xs font-medium text-slate-500 mb-1.5">Team name</span>
              <input required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="e.g. Sunday Reds" />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-500 mb-1.5">Logo URL (optional)</span>
              <input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className={inputCls} placeholder="https://..." />
            </label>
          </div>
          <button type="submit" disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60">
            {busy ? 'Creating...' : 'Create and pick players'}
          </button>
        </form>
      )}

      {!list.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {!listLoaded || listLoading ? 'Loading...' : (
            <>You have no teams yet. <button onClick={() => setCreating(true)} className="text-indigo-600 hover:underline">Create your first team</button>. You need players in your group first.</>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => (
            <Link key={t._id} to={`/dashboard/teams/${t._id}`} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-200 transition flex items-center gap-3">
              {t.logoUrl ? <img src={t.logoUrl} alt="" className="h-12 w-12 rounded-xl object-cover" /> : (
                <div className="h-12 w-12 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Shirt size={22} /></div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 truncate">{t.name}</p>
                <p className="text-xs text-slate-500">{t.playerCount} player{t.playerCount === 1 ? '' : 's'}{t.status !== 'active' ? ` · ${t.status}` : ''}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}