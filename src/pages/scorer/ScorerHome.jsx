import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, CheckCircle2, CircleAlert, MapPin, Play, Radio, RefreshCw } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { useAppSelector } from '../../store/hooks';

// The SCORER's home page. The scorer starts and runs the scoring of the matches the organization assigned.
const STATUS = {
  scheduled: ['Scheduled', 'bg-blue-50 text-blue-700'],
  toss_done: ['Toss done', 'bg-blue-50 text-blue-700'],
  live: ['LIVE', 'bg-rose-50 text-rose-700'],
  innings_break: ['Innings break', 'bg-amber-50 text-amber-700'],
  completed: ['Completed', 'bg-emerald-50 text-emerald-700'],
};
const when = (d) => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const hoursText = (min) => (min % 60 === 0 ? `${min / 60} hour${min === 60 ? '' : 's'}` : `${min} minutes`);

function Stat({ label, value, tone = 'text-slate-800' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-2xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

function MatchCard({ m }) {
  const [label, tone] = STATUS[m.status] || [m.status, 'bg-slate-100 text-slate-600'];
  const isLive = ['live', 'innings_break'].includes(m.status);
  const started = m.status === 'toss_done' || isLive;
  const r = m.readiness;
  const o = m.officials;

  let action;
  if (m.status === 'completed') {
    action = <Link to={`/liveScores?match=${m._id}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">View scorecard</Link>;
  } else if (m.scoring.canOpen) {
    action = (
      <Link to={`/dashboard/matches/${m._id}/score`} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
        <Play size={14} /> {started ? 'Continue scoring' : 'Start scoring'}
      </Link>
    );
  } else {
    action = (
      <div className="text-right">
        <button disabled className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400 cursor-not-allowed"><Play size={14} /> Start scoring</button>
        <p className="mt-1 text-xs text-slate-500">Opens {when(m.scoring.opensAt)}</p>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border bg-white p-4 shadow-sm ${isLive ? 'border-rose-200' : 'border-slate-200'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">{m.tournament?.name}{m.matchNumber ? ` · Match ${m.matchNumber}` : ''} · {m.format}{m.overs ? ` · ${m.overs} overs` : ''}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>
      </div>

      <p className="mt-2 text-lg font-bold text-slate-800">{m.teamA.name} <span className="font-normal text-slate-400">vs</span> {m.teamB.name}</p>
      {m.innings.length > 0 && (
        <div className="mt-1 space-y-0.5 text-sm text-slate-700">
          {m.innings.map((i) => <p key={i.number}>{i.battingTeam}: <b>{i.runs}/{i.wickets}</b> <span className="text-slate-500">({i.overs} ov)</span></p>)}
        </div>
      )}
      {m.result?.summary && <p className="mt-1 text-sm text-emerald-700">{m.result.summary}</p>}

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {when(m.scheduledAt)}</span>
        {m.venue && <span className="inline-flex items-center gap-1"><MapPin size={12} /> {m.venue}</span>}
      </div>

      <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 space-y-0.5">
        <p><span className="text-slate-400">Umpires:</span> {o.umpires.length ? o.umpires.join(', ') : '—'}{o.tvUmpire ? ` · TV: ${o.tvUmpire}` : ''}{o.matchReferee ? ` · Referee: ${o.matchReferee}` : ''}</p>
        {m.toss && <p><span className="text-slate-400">Toss:</span> {m.toss.winner} chose to {m.toss.decision}</p>}
      </div>

      {r && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {[[r.xiA, `${m.teamA.name} XI`], [r.xiB, `${m.teamB.name} XI`]].map(([ok, text]) => (
            <span key={text} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {ok ? <CheckCircle2 size={12} /> : <CircleAlert size={12} />} {text}{ok ? '' : ' not set yet'}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex justify-end">{action}</div>
    </div>
  );
}

function Section({ title, hint, items }) {
  if (!items.length) return null;
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-semibold text-slate-800">{title} <span className="font-normal text-slate-400">({items.length})</span></h2>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{items.map((m) => <MatchCard key={m._id} m={m} />)}</div>
    </section>
  );
}

export default function ScorerHome() {
  const user = useAppSelector((s) => s.auth.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    try {
      const r = await axiosInstance.get('/scoring/dashboard');
      setData(r.data.data);
    } catch (e) {
      if (!silent) toast.error(e.response?.data?.message || 'Failed to load your matches');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) load(true); }, 30000);
    return () => clearInterval(t);
  }, [load]);

  const m = data?.matches;
  const none = m && !m.live.length && !m.today.length && !m.upcoming.length && !m.recent.length;

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F9] p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Welcome, {(data?.scorer.name || user?.name || 'scorer').split(' ')[0]}</h1>
          <p className="text-sm text-slate-500">
            Scorer{data?.scorer.organization ? ` for ${data.scorer.organization}` : ''}. You start and run the scoring of the matches assigned to you.
          </p>
        </div>
        <button onClick={() => load()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Stat label="Live now" value={data?.counts.live ?? '–'} tone="text-rose-600" />
        <Stat label="Today / due" value={data?.counts.today ?? '–'} />
        <Stat label="Upcoming" value={data?.counts.upcoming ?? '–'} />
        <Stat label="Matches scored" value={data?.scorer.matchesScored ?? '–'} />
        <Stat label="Balls recorded" value={data?.scorer.ballsRecorded ?? '–'} />
      </div>

      {data && data.scoringOpensBeforeMinutes >= 0 && (
        <p className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
          You can open a match for scoring {hoursText(data.scoringOpensBeforeMinutes)} before its start time. After the toss it stays open until the match ends.
        </p>
      )}

      {!data ? (
        <p className="text-sm text-slate-500">{loading ? 'Loading...' : ''}</p>
      ) : none ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No matches are assigned to you yet. The organization assigns a scorer when it schedules a match.
        </div>
      ) : (
        <>
          {m.live.length > 0 && (
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-600"><Radio size={16} /> You have {m.live.length} live match{m.live.length > 1 ? 'es' : ''}</div>
          )}
          <Section title="Live now" hint="Continue where you left off." items={m.live} />
          <Section title="Today and due" hint="Matches scheduled for today, and any that are waiting to be started." items={m.today} />
          <Section title="Upcoming" items={m.upcoming} />
          <Section title="Recent results" items={m.recent} />
        </>
      )}
    </div>
  );
}