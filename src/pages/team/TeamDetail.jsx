import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Search, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTeam, setSquad, updateTeam, deleteTeam } from '../../store/action/teams.action';
import { clearTeamDetail } from '../../store/Slice/teamsSlice';
import { fetchMembers } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';

const MAX_SQUAD = 25;
const inputCls = 'w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';

// One team: edit it, and pick its squad from MY group members (checkboxes)
export default function TeamDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { detail } = useAppSelector((s) => s.teams);
  const { members } = useAppSelector((s) => s.group);
  const team = detail && detail._id === id ? detail : null;

  const [selected, setSelected] = useState(new Set());
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', logoUrl: '' });
  const [busy, setBusy] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    dispatch(fetchTeam(id));
    return () => { dispatch(clearTeamDetail()); };
  }, [id]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => { dispatch(fetchMembers({ search: query || undefined, limit: 100 })); }, [query]);

  // whenever the saved team changes (first load, after saving) the checkboxes follow it
  useEffect(() => {
    if (!team) return;
    setSelected(new Set(team.players.map((p) => p._id)));
    setForm({ name: team.name, logoUrl: team.logoUrl || '' });
  }, [team]);

  const saved = useMemo(() => new Set((team?.players || []).map((p) => p._id)), [team]);
  const dirty = selected.size !== saved.size || [...selected].some((x) => !saved.has(x));
  const removedCount = [...saved].filter((x) => !selected.has(x)).length;

  const toggle = (pid) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) next.delete(pid);
      else if (next.size >= MAX_SQUAD) { toast.error(`A team can have at most ${MAX_SQUAD} players`); return prev; }
      else next.add(pid);
      return next;
    });
  };

  const run = async (label, fn, okMsg) => {
    setBusy(label);
    try {
      await fn();
      if (okMsg) toast.success(okMsg);
      return true;
    } catch (e) {
      toast.error(errMsg(e));
      return false;
    } finally {
      setBusy('');
    }
  };

  const saveSquad = () => run('squad', async () => {
    await dispatch(setSquad({ id, players: [...selected] })).unwrap();
    await dispatch(fetchTeam(id));
  }, 'Squad saved');

  const saveDetails = async (e) => {
    e.preventDefault();
    const ok = await run('edit', async () => {
      await dispatch(updateTeam({ id, name: form.name.trim(), ...(form.logoUrl.trim() && { logoUrl: form.logoUrl.trim() }) })).unwrap();
      await dispatch(fetchTeam(id));
    }, 'Team updated');
    if (ok) setEditing(false);
  };

  const toggleStatus = () => run('status', async () => {
    await dispatch(updateTeam({ id, status: team.status === 'active' ? 'inactive' : 'active' })).unwrap();
    await dispatch(fetchTeam(id));
  });

  const remove = async () => {
    const ok = await run('delete', () => dispatch(deleteTeam(id)).unwrap(), 'Team deleted');
    if (ok) navigate('/dashboard/teams');
    else setConfirmDelete(false);
  };

  if (!team) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
      <Link to="/dashboard/teams" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"><ArrowLeft size={14} /> My teams</Link>

      {/* header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {editing ? (
          <form onSubmit={saveDetails} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input required minLength={2} maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="Team name" />
              <input type="url" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className={inputCls} placeholder="Logo URL (optional)" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={busy === 'edit'} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{busy === 'edit' ? 'Saving...' : 'Save'}</button>
              <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">Cancel</button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {team.logoUrl ? <img src={team.logoUrl} alt="" className="h-14 w-14 rounded-xl object-cover" /> : (
                <div className="h-14 w-14 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg font-bold">{team.name.slice(0, 2).toUpperCase()}</div>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-slate-800 truncate">{team.name}</h1>
                <p className="text-sm text-slate-500">{saved.size} player{saved.size === 1 ? '' : 's'} · {team.status}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"><Pencil size={14} /> Edit</button>
              <button onClick={toggleStatus} disabled={busy === 'status'} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60">
                {team.status === 'active' ? 'Mark inactive' : 'Mark active'}
              </button>
              {!confirmDelete ? (
                <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><Trash2 size={14} /> Delete</button>
              ) : (
                <>
                  <button onClick={remove} disabled={busy === 'delete'} className="rounded-lg bg-rose-600 px-3 py-2 text-sm text-white disabled:opacity-60">Yes, delete</button>
                  <button onClick={() => setConfirmDelete(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600">No</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* squad builder */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div>
            <h2 className="font-semibold text-slate-700">Squad</h2>
            <p className="text-xs text-slate-500">Tick players from your group. {selected.size} / {MAX_SQUAD} selected.</p>
          </div>
          <div className="relative w-full sm:w-60">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your group..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
        </div>

        {!members.items.length ? (
          <p className="p-8 text-center text-sm text-slate-500">
            {query ? 'No player matches your search.' : (<>Your group is empty. <Link to="/dashboard/outsiders" className="text-indigo-600 hover:underline">Invite players</Link> first.</>)}
          </p>
        ) : (
          <div className="max-h-[28rem] overflow-y-auto divide-y divide-slate-100">
            {members.items.map((p) => (
              <label key={p._id} className="flex cursor-pointer items-center gap-3 p-3 hover:bg-slate-50">
                <input type="checkbox" checked={selected.has(p._id)} onChange={() => toggle(p._id)} />
                <span className="flex-1 min-w-0 truncate text-sm text-slate-700">{p.userId?.name || 'Player'}</span>
                <span className="text-xs text-slate-500">{TYPE_LABEL[p.playerType] || '—'}</span>
              </label>
            ))}
          </div>
        )}
        {members.total > members.items.length && (
          <p className="border-t border-slate-100 p-3 text-xs text-slate-500">Showing {members.items.length} of {members.total} players. Use the search to find others.</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
          <p className="text-xs text-slate-500">
            {removedCount > 0 ? `${removedCount} player${removedCount > 1 ? 's' : ''} will also leave this team's Playing XIs and tournament squads.` : 'Players only come from your group.'}
          </p>
          <button onClick={saveSquad} disabled={!dirty || busy === 'squad'}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50">
            {busy === 'squad' ? 'Saving...' : 'Save squad'}
          </button>
        </div>
      </div>
    </div>
  );
}