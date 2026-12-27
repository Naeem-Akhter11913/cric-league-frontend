import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Pencil,
  Search,
  Trash2,
  Users,
  Check,
  X,
  Power,
  AlertTriangle,
  UserPlus,
  RotateCcw,
  Shield,
  Lock,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTeam, setSquad, updateTeam, deleteTeam } from '../../store/action/teams.action';
import { clearTeamDetail } from '../../store/Slice/teamsSlice';
import { fetchMembers } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';

const MAX_SQUAD = 25;

const inputCls =
  'h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'TM';

function TeamAvatar({ name, logoUrl, size = 'lg' }) {
  const [failed, setFailed] = useState(false);
  const dim = size === 'lg' ? 'h-16 w-16 rounded-2xl text-lg' : 'h-10 w-10 rounded-xl text-xs';

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  if (logoUrl && !failed) {
    return (
      <img
        src={logoUrl}
        alt={name || 'Team logo'}
        onError={() => setFailed(true)}
        className={`${dim} shrink-0 object-cover ring-1 ring-slate-200`}
      />
    );
  }

  return (
    <div
      className={`${dim} flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-500 font-bold text-white shadow-sm`}
    >
      {getInitials(name)}
    </div>
  );
}

function StatusPill({ status }) {
  const active = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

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
  const [onlySelected, setOnlySelected] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', logoUrl: '' });
  const [busy, setBusy] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    dispatch(fetchTeam(id));
    return () => {
      dispatch(clearTeamDetail());
    };
  }, [id, dispatch]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchMembers({ search: query || undefined, limit: 100 }));
  }, [query, dispatch]);

  // Whenever the saved team changes (first load, after saving), sync selection & form
  useEffect(() => {
    if (!team) return;
    setSelected(new Set(team.players.map((p) => p._id)));
    setForm({ name: team.name, logoUrl: team.logoUrl || '' });
  }, [team]);

  const saved = useMemo(() => new Set((team?.players || []).map((p) => p._id)), [team]);

  const { dirty, addedCount, removedCount } = useMemo(() => {
    let added = 0;
    let removed = 0;
    selected.forEach((pid) => {
      if (!saved.has(pid)) added += 1;
    });
    saved.forEach((pid) => {
      if (!selected.has(pid)) removed += 1;
    });
    return { dirty: added > 0 || removed > 0, addedCount: added, removedCount: removed };
  }, [selected, saved]);

  const visibleMembers = useMemo(() => {
    const items = members?.items || [];
    if (!onlySelected) return items;
    return items.filter((p) => selected.has(p._id));
  }, [members?.items, onlySelected, selected]);

  const toggle = (pid) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) {
        next.delete(pid);
      } else if (next.size >= MAX_SQUAD) {
        toast.error(`A team can have at most ${MAX_SQUAD} players`);
        return prev;
      } else {
        next.add(pid);
      }
      return next;
    });
  };

  const selectVisible = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      let hitLimit = false;
      for (const p of visibleMembers) {
        if (next.size >= MAX_SQUAD) {
          hitLimit = true;
          break;
        }
        next.add(p._id);
      }
      if (hitLimit) toast.error(`Squad cap reached (${MAX_SQUAD} players max)`);
      return next;
    });
  };

  const resetSelection = () => {
    setSelected(new Set(saved));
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

  const saveSquad = () =>
    run(
      'squad',
      async () => {
        await dispatch(setSquad({ id, players: [...selected] })).unwrap();
        await dispatch(fetchTeam(id));
      },
      'Squad saved'
    );

  const saveDetails = async (e) => {
    e.preventDefault();
    const ok = await run(
      'edit',
      async () => {
        await dispatch(
          updateTeam({
            id,
            name: form.name.trim(),
            ...(form.logoUrl.trim() && { logoUrl: form.logoUrl.trim() }),
          })
        ).unwrap();
        await dispatch(fetchTeam(id));
      },
      'Team updated'
    );
    if (ok) setEditing(false);
  };

  const toggleStatus = () =>
    run(
      'status',
      async () => {
        await dispatch(
          updateTeam({ id, status: team.status === 'active' ? 'inactive' : 'active' })
        ).unwrap();
        await dispatch(fetchTeam(id));
      },
      team.status === 'active' ? 'Team marked inactive' : 'Team marked active'
    );

  const remove = async () => {
    const ok = await run('delete', () => dispatch(deleteTeam(id)).unwrap(), 'Team deleted');
    if (ok) navigate('/dashboard/teams');
    else setConfirmDelete(false);
  };

  if (!team) {
    return (
      <div className="h-full bg-[#F7F7F9] p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl space-y-5 animate-pulse">
          <div className="h-5 w-28 rounded bg-slate-200" />
          <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
          <div className="h-96 rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  const capacityPct = Math.min(100, Math.round((selected.size / MAX_SQUAD) * 100));

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F9] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto space-y-5 pb-20">
        {/* Back link */}
        <Link
          to="/dashboard/teams"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft size={15} />
          Back to my teams
        </Link>

        {/* Team header card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          {editing ? (
            <form onSubmit={saveDetails} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Edit team details</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setForm({ name: team.name, logoUrl: team.logoUrl || '' });
                  }}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-team-name" className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Team name
                  </label>
                  <input
                    id="edit-team-name"
                    required
                    minLength={2}
                    maxLength={60}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={inputCls}
                    placeholder="Team name"
                  />
                </div>
                <div>
                  <label htmlFor="edit-team-logo" className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Logo URL (optional)
                  </label>
                  <input
                    id="edit-team-logo"
                    type="url"
                    value={form.logoUrl}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                    className={inputCls}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setForm({ name: team.name, logoUrl: team.logoUrl || '' });
                  }}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy === 'edit'}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                >
                  {busy === 'edit' ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <TeamAvatar name={team.name} logoUrl={team.logoUrl} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">
                      {team.name}
                    </h1>
                    <StatusPill status={team.status} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <Users size={13} className="text-indigo-500" />
                      {saved.size} player{saved.size === 1 ? '' : 's'} in squad
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Lock size={12} />
                      Private to group
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil size={14} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={toggleStatus}
                  disabled={busy === 'status'}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <Power size={14} />
                  {team.status === 'active' ? 'Mark inactive' : 'Mark active'}
                </button>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 p-1">
                    <button
                      type="button"
                      onClick={remove}
                      disabled={busy === 'delete'}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                    >
                      {busy === 'delete' ? 'Deleting...' : 'Confirm delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-white"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Squad builder */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {/* Top bar + capacity meter */}
          <div className="space-y-4 border-b border-slate-100 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Shield size={17} className="text-indigo-600" />
                  Squad Builder
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Select players from your group ({selected.size} of {MAX_SQUAD} slots used).
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search group members..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-8 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Capacity bar & quick actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-[200px] flex-1 items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      capacityPct >= 100
                        ? 'bg-rose-500'
                        : capacityPct >= 80
                          ? 'bg-amber-500'
                          : 'bg-indigo-600'
                    }`}
                    style={{ width: `${capacityPct}%` }}
                  />
                </div>
                <span className="text-xs font-semibold tabular-nums text-slate-600">
                  {selected.size}/{MAX_SQUAD}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOnlySelected((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
                    onlySelected
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Check size={13} />
                  Selected ({selected.size})
                </button>
                {visibleMembers.length > 0 && (
                  <button
                    type="button"
                    onClick={selectVisible}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    <UserPlus size={13} />
                    Add visible
                  </button>
                )}
                {dirty && (
                  <button
                    type="button"
                    onClick={resetSelection}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50"
                  >
                    <RotateCcw size={12} />
                    Undo edits
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Roster list */}
          {!visibleMembers.length ? (
            <div className="p-10 text-center text-sm text-slate-500">
              {onlySelected ? (
                <>
                  No selected players match this view.{' '}
                  <button
                    type="button"
                    onClick={() => setOnlySelected(false)}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Show all group members
                  </button>
                </>
              ) : query ? (
                'No player matches your search.'
              ) : (
                <>
                  Your group is empty.{' '}
                  <Link to="/dashboard/outsiders" className="font-medium text-indigo-600 hover:underline">
                    Invite players
                  </Link>{' '}
                  first.
                </>
              )}
            </div>
          ) : (
            <div className="max-h-[28rem] divide-y divide-slate-100 overflow-y-auto">
              {visibleMembers.map((p) => {
                const isChecked = selected.has(p._id);
                const wasSaved = saved.has(p._id);
                const name = p.userId?.name || 'Player';
                return (
                  <label
                    key={p._id}
                    className={`flex cursor-pointer items-center gap-3.5 px-5 py-3 transition ${
                      isChecked ? 'bg-indigo-50/40 hover:bg-indigo-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggle(p._id)}
                      className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                    />
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                      {getInitials(name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-slate-800">{name}</span>
                        {isChecked && !wasSaved && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Adding
                          </span>
                        )}
                        {!isChecked && wasSaved && (
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                            Removing
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {TYPE_LABEL[p.playerType] || '—'}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {members.total > members.items.length && (
            <p className="border-t border-slate-100 bg-slate-50/60 px-5 py-2.5 text-xs text-slate-500">
              Showing {members.items.length} of {members.total} players. Use search to find others.
            </p>
          )}

          {/* Footer / Save bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <div className="text-xs text-slate-500">
              {removedCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                  <AlertTriangle size={14} className="shrink-0 text-amber-500" />
                  {removedCount} player{removedCount > 1 ? 's' : ''} will leave this team&apos;s Playing XIs and tournament squads.
                </span>
              ) : addedCount > 0 ? (
                <span className="font-medium text-emerald-700">
                  +{addedCount} new player{addedCount > 1 ? 's' : ''} ready to save.
                </span>
              ) : (
                'Players only come from your private group.'
              )}
            </div>

            <button
              type="button"
              onClick={saveSquad}
              disabled={!dirty || busy === 'squad'}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy === 'squad' ? 'Saving...' : 'Save squad'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}