import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    CalendarDays, CheckCircle2, CircleAlert, MapPin, Pencil, Plus, Radio, RefreshCw, Trophy, UserCheck, Users, Swords,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import Modal from '../model/Modal';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchMatchOptions, createMatch } from '../store/action/match.action';
// import { ScheduleForm } from './Matches';
import OfficialsModal from '../components/organization/OfficialsModal';
import TeamBadge from '../components/organization/TeamBadge';
import ScheduleForm from '../components/ScheduleForm';

/*  ORGANIZER HOME, tournament by tournament.
 *  The organization schedules matches and assigns the people. The assigned SCORER starts and runs the scoring.  */

const MATCH_STATUS = {
    scheduled: ['Scheduled', 'bg-blue-50 text-blue-700'],
    toss_done: ['Toss done', 'bg-blue-50 text-blue-700'],
    live: ['LIVE', 'bg-rose-50 text-rose-700'],
    innings_break: ['Innings break', 'bg-amber-50 text-amber-700'],
    completed: ['Completed', 'bg-emerald-50 text-emerald-700'],
    cancelled: ['Cancelled', 'bg-gray-100 text-gray-500'],
    abandoned: ['Abandoned', 'bg-gray-100 text-gray-500'],
};
const TOURNAMENT_STATUS = {
    draft: 'Draft', registration_open: 'Registration open', upcoming: 'Upcoming', ongoing: 'Ongoing', completed: 'Completed',
};
const UPCOMING = ['scheduled', 'toss_done'];
const LIVE = ['live', 'innings_break'];
const FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'live', label: 'Live' },
    { key: 'completed', label: 'Completed' },
    { key: 'attention', label: 'Needs attention' },
];

const timeOf = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const dayKey = (d) => new Date(d).toDateString();
const dayLabel = (d) => {
    const date = new Date(d);
    const today = new Date();
    const tomorrow = new Date(Date.now() + 86400000);
    const base = date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
    if (date.toDateString() === today.toDateString()) return `Today · ${base}`;
    if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow · ${base}`;
    return base;
};
const matchFilter = (m, key) => {
    if (key === 'upcoming') return UPCOMING.includes(m.status);
    if (key === 'live') return LIVE.includes(m.status);
    if (key === 'completed') return m.status === 'completed';
    if (key === 'attention') return !!m.readiness && !m.readiness.ready;
    return true;
};

/* ------------------------------- small parts ------------------------------ */

const Stat = ({ label, value, sub, icon: Icon, bg, fg }) => (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: bg, color: fg }}><Icon size={20} /></div>
        <div className="min-w-0">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-xl font-bold text-gray-800">{value}</p>
            {sub && <p className="truncate text-xs text-gray-400">{sub}</p>}
        </div>
    </div>
);

const Chip = ({ ok, children, to }) => {
    const cls = `inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`;
    const body = <>{ok ? <CheckCircle2 size={12} /> : <CircleAlert size={12} />} {children}</>;
    return !ok && to ? <Link to={to} className={`${cls} hover:bg-amber-100`}>{body}</Link> : <span className={cls}>{body}</span>;
};

const TeamLine = ({ team, innings }) => (
    <div className="flex min-w-0 items-center gap-2">
        {team.logoUrl ? <img src={team.logoUrl} alt="" className="h-8 w-8 rounded-full object-cover" /> : <TeamBadge name={team.name} size={32} />}
        <span className="truncate font-semibold text-gray-800">{team.name}</span>
        {innings && <span className="ml-auto whitespace-nowrap text-sm font-bold text-gray-800">{innings.runs}/{innings.wickets} <span className="font-normal text-gray-400">({innings.overs})</span></span>}
    </div>
);

function MatchRow({ m, onOfficials }) {
    const [label, tone] = MATCH_STATUS[m.status] || [m.status, 'bg-gray-100 text-gray-600'];
    const o = m.officials;
    const isUpcoming = UPCOMING.includes(m.status);
    const isLive = LIVE.includes(m.status);
    const dim = ['cancelled', 'abandoned'].includes(m.status);
    const inningsOf = (team) => m.innings.find((i) => i.battingTeam === team.name);
    const r = m.readiness;

    return (
        <div className={`rounded-2xl border bg-white p-4 shadow-sm ${isLive ? 'border-rose-200' : 'border-gray-200'} ${dim ? 'opacity-60' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-gray-500">
                    <b className="text-gray-700">{timeOf(m.scheduledAt)}</b>{m.matchNumber ? ` · Match ${m.matchNumber}` : ''} · {m.format}{m.overs ? ` · ${m.overs} overs` : ''}
                    {m.venue && <span className="inline-flex items-center gap-1"> · <MapPin size={11} /> {m.venue}</span>}
                </p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <TeamLine team={m.teamA} innings={inningsOf(m.teamA)} />
                <TeamLine team={m.teamB} innings={inningsOf(m.teamB)} />
            </div>
            {m.result?.summary && <p className="mt-2 text-sm text-emerald-700">{m.result.summary}</p>}

            {/* officials: who works this match */}
            <div className="mt-3 grid gap-x-6 gap-y-1 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 sm:grid-cols-2">
                <p>
                    <span className="text-gray-400">Scorer: </span>
                    {o.scorer ? <b className="text-indigo-700">{o.scorer.name}</b> : <b className="text-amber-600">Not assigned</b>}
                </p>
                <p>
                    <span className="text-gray-400">Umpires: </span>
                    {o.umpires.length ? o.umpires.join(', ') : <b className="text-amber-600">Not set</b>}
                </p>
                <p><span className="text-gray-400">TV umpire: </span>{o.tvUmpire || '—'}</p>
                <p><span className="text-gray-400">Referee: </span>{o.matchReferee || '—'}</p>
            </div>

            {m.status === 'scheduled' && o.scorer && <p className="mt-2 text-xs text-gray-500">{o.scorer.name} will start the scoring when the match begins. You can watch it live.</p>}
            {isLive && o.scorer && <p className="mt-2 text-xs text-rose-600">Being scored by {o.scorer.name}.</p>}

            {r && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Chip ok={r.scorer}>Scorer</Chip>
                    <Chip ok={r.umpires}>2 umpires</Chip>
                    <Chip ok={r.xiA} to={m.teamA.mine ? '/dashboard/playing-xi' : null}>{m.teamA.name} XI{!r.xiA && !m.teamA.mine ? ' (captain sets it)' : ''}</Chip>
                    <Chip ok={r.xiB} to={m.teamB.mine ? '/dashboard/playing-xi' : null}>{m.teamB.name} XI{!r.xiB && !m.teamB.mine ? ' (captain sets it)' : ''}</Chip>
                    {r.ready && <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">Ready</span>}
                </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                {(isUpcoming || isLive) && (
                    <button onClick={() => onOfficials(m)} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50">
                        <UserCheck size={14} /> Officials
                    </button>
                )}
                {isUpcoming && (
                    <Link to="/dashboard/matches" className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"><Pencil size={14} /> Edit match</Link>
                )}
                {(isLive || m.status === 'completed') && (
                    <Link to={`/dashboard/live-scores?match=${m._id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
                        <Radio size={14} /> {m.status === 'completed' ? 'Scorecard' : 'Watch live'}
                    </Link>
                )}
            </div>
        </div>
    );
}

/* --------------------------------- page ---------------------------------- */

export default function Dashboard() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const options = useAppSelector((s) => s.match.options);

    const [selected, setSelected] = useState(null);      // tournament the organizer clicked (null = the server picks the running one)
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all');
    const [officialsFor, setOfficialsFor] = useState(null);
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [board, setBoard] = useState(null);             // points table + top performers of the open tournament

    const load = useCallback(async (silent) => {
        if (!silent) setLoading(true);
        try {
            const r = await axiosInstance.get('/organizer/dashboard', { params: selected ? { tournamentId: selected } : {} });
            setData(r.data.data);
        } catch (e) {
            if (!silent) toast.error(e.response?.data?.message || 'Failed to load the dashboard');
        } finally {
            setLoading(false);
        }
    }, [selected]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => {
        const t = setInterval(() => { if (!document.hidden) load(true); }, 20000);
        return () => clearInterval(t);
    }, [load]);

    const activeId = selected || data?.selectedTournamentId || null;
    const active = data?.tournaments.find((t) => t._id === activeId) || null;

    useEffect(() => {
        if (!activeId) { setBoard(null); return; }
        axiosInstance.get('/points-table', { params: { tournamentId: activeId } })
            .then((r) => setBoard(r.data.data))
            .catch(() => setBoard(null));
    }, [activeId]);

    const schedule = data?.schedule || [];
    const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.key, schedule.filter((m) => matchFilter(m, f.key)).length])), [schedule]);
    const shown = schedule.filter((m) => matchFilter(m, filter));
    const days = useMemo(() => {
        const map = new Map();
        shown.forEach((m) => { const k = dayKey(m.scheduledAt); map.set(k, [...(map.get(k) || []), m]); });
        return [...map.values()];
    }, [shown]);

    const openSchedule = () => {
        if (data?.counts.scorers === 0) {
            toast.error('Create a scorer account first. Every match needs a scorer.');
            navigate('/dashboard/scorers');
            return;
        }
        setScheduleOpen(true);
        dispatch(fetchMatchOptions());
    };
    const handleCreate = async (payload) => {
        try {
            setSaving(true);
            await dispatch(createMatch(payload)).unwrap();
            toast.success('Match scheduled');
            setScheduleOpen(false);
            if (payload.tournamentId && payload.tournamentId !== activeId) setSelected(payload.tournamentId);
            else load(true);
        } catch (err) {
            toast.error(typeof err === 'string' ? err : 'Failed to schedule the match');
        } finally {
            setSaving(false);
        }
    };

    if (!data) return <div className="p-6 text-sm text-gray-500">{loading ? 'Loading your dashboard...' : ''}</div>;

    const c = data.counts;
    const a = data.attention;
    const firstMissing = data.tournaments.find((t) => t.missingOfficials > 0);

    const attention = [];
    if (a.noScorers) attention.push({ key: 'sc', text: 'You have no scorer yet. Every match needs a scorer to run the scoring.', to: '/dashboard/scorers', cta: 'Add a scorer' });
    if (a.matchesMissingOfficials > 0) attention.push({ key: 'mo', text: `${a.matchesMissingOfficials} upcoming match${a.matchesMissingOfficials > 1 ? 'es' : ''} still need a scorer or two umpires.`, onClick: () => { if (firstMissing) setSelected(firstMissing._id); setFilter('attention'); }, cta: 'Show them' });
    a.pendingEntries.items.forEach((p) => attention.push({ key: `pe${p.tournamentId}`, text: `${p.count} team ${p.count > 1 ? 'entries are' : 'entry is'} waiting for your approval in ${p.name}.`, to: '/dashboard/tournaments', cta: 'Review' }));
    if (a.joinRequests > 0) attention.push({ key: 'jr', text: `${a.joinRequests} player${a.joinRequests > 1 ? 's' : ''} asked to join your group.`, to: '/dashboard/group-requests', cta: 'Review' });
    a.draftTournaments.forEach((t) => attention.push({ key: `dr${t._id}`, text: `${t.name} is still a draft.`, to: '/dashboard/tournaments', cta: 'Open registration' }));

    return (
        <div className="h-full overflow-y-auto bg-[#F7F7F9] p-4 sm:p-6 space-y-6">
            {/* header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-gray-800">Welcome, {data.organizer.name.split(' ')[0] || 'organizer'}</h1>
                    <p className="text-sm text-gray-500">Your tournaments, match schedules and officials. The scorer you assign starts and runs the scoring.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => load()} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <button onClick={openSchedule} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                        <Plus size={16} /> Schedule match
                    </button>
                </div>
            </div>

            {/* numbers */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <Stat label="Live now" value={c.matches.live} sub="Matches being scored" icon={Radio} bg="#FEF2F2" fg="#DC2626" />
                <Stat label="Today" value={c.matches.today} sub="Matches scheduled today" icon={CalendarDays} bg="#EFF6FF" fg="#2563EB" />
                <Stat label="Next 7 days" value={c.matches.next7Days} sub={`${c.matches.completed} completed so far`} icon={Swords} bg="#ECFDF5" fg="#16A34A" />
                <Stat label="Tournaments" value={`${c.tournaments.active} / ${c.tournaments.total}`} sub="Active / total" icon={Trophy} bg="#EEF2FF" fg="#4F46E5" />
                <Stat label="Scorers" value={c.scorers} sub={`${c.teams} teams · ${c.players} players`} icon={UserCheck} bg="#FFF7ED" fg="#EA580C" />
            </div>

            {/* needs the organizer */}
            <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                <h2 className="border-b border-gray-100 p-4 font-semibold text-gray-700">Needs your attention</h2>
                {attention.length === 0 ? (
                    <p className="flex items-center gap-2 p-4 text-sm text-emerald-700"><CheckCircle2 size={16} /> You are all caught up.</p>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {attention.map((x) => (
                            <div key={x.key} className="flex flex-wrap items-center justify-between gap-2 p-4">
                                <p className="flex items-center gap-2 text-sm text-gray-700"><CircleAlert size={16} className="shrink-0 text-amber-500" /> {x.text}</p>
                                {x.to
                                    ? <Link to={x.to} className="text-sm font-medium text-indigo-600 hover:underline">{x.cta}</Link>
                                    : <button onClick={x.onClick} className="text-sm font-medium text-indigo-600 hover:underline">{x.cta}</button>}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* live right now */}
            {data.live.length > 0 && (
                <div>
                    <h2 className="mb-3 flex items-center gap-2 font-semibold text-rose-600"><Radio size={16} /> Live now</h2>
                    <div className="grid gap-4 lg:grid-cols-2">
                        {data.live.map((m) => <MatchRow key={m._id} m={m} onOfficials={setOfficialsFor} />)}
                    </div>
                </div>
            )}

            {/* tournaments */}
            <div>
                <h2 className="mb-3 font-semibold text-gray-700">Tournaments</h2>
                {data.tournaments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                        No tournament yet. <Link to="/dashboard/tournaments" className="text-indigo-600 hover:underline">Create your first tournament</Link>.
                    </div>
                ) : (
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {data.tournaments.map((t) => (
                            <button key={t._id} onClick={() => { setSelected(t._id); setFilter('all'); }}
                                className={`w-64 shrink-0 rounded-2xl border bg-white p-4 text-left shadow-sm transition ${t._id === activeId ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-gray-200 hover:border-indigo-200'}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <p className="truncate font-semibold text-gray-800">{t.name}</p>
                                    <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{TOURNAMENT_STATUS[t.status] || t.status}</span>
                                </div>
                                <p className="mt-1 flex items-center gap-1 text-xs text-gray-500"><Users size={12} /> {t.teams} / {t.maxTeams} teams</p>
                                <p className="mt-2 text-xs text-gray-600">
                                    {t.matches.total} matches · <span className="text-rose-600">{t.matches.live} live</span> · {t.matches.upcoming} upcoming · {t.matches.completed} done
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {t.pendingEntries > 0 && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">{t.pendingEntries} entries waiting</span>}
                                    {t.missingOfficials > 0 && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">{t.missingOfficials} need officials</span>}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* the schedule of the open tournament  +  side column */}
            {active && (
                <div className="grid gap-6 xl:grid-cols-3">
                    <div className="space-y-4 xl:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">{active.name}: match schedule</h2>
                                <p className="text-xs text-gray-500">{TOURNAMENT_STATUS[active.status]} · {active.teams} teams · {schedule.length} matches</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link to="/dashboard/tournaments" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">Manage tournament</Link>
                                <button onClick={openSchedule} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"><Plus size={14} /> Add match</button>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {FILTERS.map((f) => (
                                <button key={f.key} onClick={() => setFilter(f.key)}
                                    className={`rounded-full border px-3 py-1 text-sm transition ${filter === f.key ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}>
                                    {f.label} <span className="text-gray-400">{counts[f.key]}</span>
                                </button>
                            ))}
                        </div>

                        {days.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
                                {schedule.length === 0 ? 'No matches scheduled in this tournament yet.' : 'No match in this view.'}
                            </div>
                        ) : (
                            days.map((day) => (
                                <div key={dayKey(day[0].scheduledAt)} className="space-y-3">
                                    <p className="text-sm font-semibold text-gray-600">{dayLabel(day[0].scheduledAt)}</p>
                                    {day.map((m) => <MatchRow key={m._id} m={m} onOfficials={setOfficialsFor} />)}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="space-y-6">
                        {/* standings */}
                        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 p-4">
                                <h3 className="font-semibold text-gray-700">Points table</h3>
                                <Link to="/dashboard/points-table" className="text-xs text-indigo-600 hover:underline">Full table</Link>
                            </div>
                            {!board?.standings?.length ? (
                                <p className="p-4 text-sm text-gray-500">The table appears once teams are in.</p>
                            ) : (
                                <table className="w-full text-sm">
                                    <thead><tr className="text-xs text-gray-400"><th className="py-2 pl-4 text-left font-medium">#</th><th className="text-left font-medium">Team</th><th className="font-medium">P</th><th className="font-medium">W</th><th className="font-medium">L</th><th className="font-medium">Pts</th><th className="pr-4 text-right font-medium">NRR</th></tr></thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {board.standings.slice(0, 6).map((s) => (
                                            <tr key={s.team._id} className="text-center text-gray-700">
                                                <td className="py-2 pl-4 text-left text-gray-400">{s.pos}</td>
                                                <td className="text-left font-medium">{s.team.name}</td>
                                                <td>{s.played}</td><td>{s.won}</td><td>{s.lost}</td>
                                                <td className="font-bold">{s.points}</td>
                                                <td className="pr-4 text-right text-xs text-gray-500">{Number(s.netRunRate).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* top performers */}
                        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 p-4">
                                <h3 className="font-semibold text-gray-700">Top performers</h3>
                                <Link to="/dashboard/statistics" className="text-xs text-indigo-600 hover:underline">All stats</Link>
                            </div>
                            {!board?.topPerformers?.length ? (
                                <p className="p-4 text-sm text-gray-500">Stats appear after the first scored match.</p>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {board.topPerformers.map((p) => (
                                        <div key={p.key} className="flex items-center justify-between gap-3 p-4">
                                            <div className="min-w-0">
                                                <p className="text-xs text-gray-400">{p.label}</p>
                                                <p className="truncate text-sm font-semibold text-gray-800">{p.name}</p>
                                                {p.team && <p className="text-xs text-gray-500">{p.team}</p>}
                                            </div>
                                            <p className="text-2xl font-bold text-indigo-600">{p.value}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* shortcuts */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                            <h3 className="mb-3 font-semibold text-gray-700">Quick actions</h3>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                {[['Tournaments', '/dashboard/tournaments'], ['Scorers', '/dashboard/scorers'], ['Teams', '/dashboard/teams'], ['Venues', '/dashboard/venues'], ['Outside players', '/dashboard/outsiders'], ['All matches', '/dashboard/matches']].map(([label, to]) => (
                                    <Link key={to} to={to} className="rounded-lg border border-gray-200 px-3 py-2 text-center text-gray-600 hover:bg-gray-50">{label}</Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* modals */}
            {officialsFor && (
                <OfficialsModal
                    match={officialsFor}
                    lookups={data.lookups}
                    onClose={() => setOfficialsFor(null)}
                    onSaved={() => { setOfficialsFor(null); load(true); }}
                />
            )}
            <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} islogin>
                {scheduleOpen && (options ? (
                    <ScheduleForm options={options} presetTournamentId={activeId} saving={saving} onSubmit={handleCreate} onClose={() => setScheduleOpen(false)} />
                ) : (
                    <div className="p-6 text-sm text-gray-500">Loading...</div>
                ))}
            </Modal>
        </div>
    );
}