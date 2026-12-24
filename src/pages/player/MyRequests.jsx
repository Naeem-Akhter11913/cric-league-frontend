import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  RefreshCw, Send, Search, ChevronDown, Check, Hourglass, Ban, X, Users,
  ArrowRight, MessageCircle, Calendar, Lightbulb,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyRequests, cancelJoinRequest } from '../../store/action/membership.action';

const SCALE = 1.25; // resize all text and spacing together

// STATIC DATA: replace with API fields later. It repeats across requests.
const SAMPLE = [
  { org: 'Noida Cricket Association • Division 1', role: 'All-Rounder • Fast-Medium Bowler' },
  { org: 'NCR Cricket League • Registered Club', role: 'Middle-Order Batter (No. 4/5)' },
  { org: 'Noida Corporate Sports Federation', role: 'Wicket-Keeper Batsman', trial: true },
  { org: 'Noida Amateur League', role: 'Spin All-Rounder' },
];

const STATUS = {
  approved: { head: 'Approved • Selected', badge: 'Approved', icon: Check, text: 'text-emerald-700', bg: 'bg-emerald-100', note: 'Your request was accepted' },
  pending: { head: 'Pending • Review', badge: 'Pending • Under Review', icon: Hourglass, text: 'text-amber-700', bg: 'bg-amber-100', note: 'Under review by the captain' },
  trial: { head: 'Pending • Squad Trial', badge: 'Pending • Trial Invited', icon: Hourglass, text: 'text-amber-700', bg: 'bg-violet-100', badgeText: 'text-violet-700', note: 'Trial invitation pending • Net session scheduled for Saturday' },
  rejected: { head: 'Declined / Archived', badge: 'Declined', icon: X, text: 'text-slate-500', bg: 'bg-slate-200', note: 'Declined by the captain' },
  cancelled: { head: 'Withdrawn / Archived', badge: 'Withdrawn', icon: Ban, text: 'text-slate-500', bg: 'bg-slate-200', note: 'Withdrawn by you' },
};

const TABS = [
  ['all', 'All Requests', () => true],
  ['approved', 'Approved', (r) => r.status === 'approved'],
  ['pending', 'Pending', (r) => r.status === 'pending'],
  ['closed', 'Declined/Withdrawn', (r) => ['rejected', 'cancelled'].includes(r.status)],
];

const btn = 'inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px] font-medium disabled:opacity-50';
const outline = `${btn} border border-slate-300 bg-white hover:bg-slate-50`;
const control = 'h-8 rounded-md border border-slate-200 bg-white text-[13px]';

export default function MyRequests() {
  const dispatch = useAppDispatch();
  const { myRequests, requestsLoading } = useAppSelector((s) => s.membership);
  const [busyId, setBusyId] = useState(null);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');

  useEffect(() => { dispatch(fetchMyRequests()); }, []);

  const cancel = async (id) => {
    setBusyId(id);
    try {
      await dispatch(cancelJoinRequest(id)).unwrap();
      toast.success('Request cancelled');
      dispatch(fetchMyRequests());
    } catch (msg) {
      toast.error(typeof msg === 'string' ? msg : 'Could not cancel');
    } finally {
      setBusyId(null);
    }
  };

  const inTab = TABS.find((t) => t[0] === tab)[2];
  const visible = myRequests
    .map((r, i) => ({ r, extra: SAMPLE[i % SAMPLE.length] }))
    .filter(({ r }) => inTab(r) && (r.teamId?.name || 'Team removed').toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (sort === 'recent' ? 1 : -1) * (new Date(b.r.createdAt) - new Date(a.r.createdAt)));

  const withdraw = (r, label) => (
    <button onClick={() => cancel(r._id)} disabled={busyId === r._id} className={outline}>
      <X size={14} /> {busyId === r._id ? '...' : label}
    </button>
  );

  return (
    <div className="h-full overflow-y-auto bg-slate-50">
      <div className="mx-auto max-w-[1344px] p-7 text-slate-800" style={{ zoom: SCALE }}>
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-slate-200"><Send size={22} /></span>
          <div>
            <h1 className="text-[28px] font-bold leading-8 text-slate-900">My Join Requests</h1>
            <p className="text-sm text-slate-600">Track the teams you asked to join, check application statuses, and manage squad invites.</p>
          </div>
        </div>

        <div className="mt-9 mb-[22px] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            {TABS.map(([key, label, test]) => (
              <button key={key} onClick={() => setTab(key)} className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${tab === key ? 'bg-slate-900 text-white' : ''}`}>
                {label} ({myRequests.filter(test).length})
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search requests..." className={`${control} w-[208px] pl-3 pr-8`} />
              <Search size={14} className="absolute right-3 top-[9px] text-slate-500" />
            </div>
            <div className="relative">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${control} appearance-none pl-3 pr-9 font-medium`}>
                <option value="recent">Sort: Most Recent</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-[9px]" />
            </div>
            <button onClick={() => dispatch(fetchMyRequests())} className={outline}>
              <RefreshCw size={14} className={requestsLoading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
        </div>

        {!visible.length ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            {requestsLoading && !myRequests.length ? 'Loading...' : !myRequests.length ? 'You have not sent any requests yet.' : 'No requests match.'}
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map(({ r, extra }) => {
              const key = r.status === 'pending' && extra.trial ? 'trial' : r.status;
              const s = STATUS[key] || STATUS.pending;
              const Icon = s.icon;
              const name = r.teamId?.name || 'Team removed';
              const sent = new Date(r.createdAt);
              return (
                <article key={r._id} className="grid items-center gap-4 rounded-xl border border-slate-200 bg-white p-[18px] shadow-sm lg:grid-cols-[418px_1fr_auto]">
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold uppercase ${s.text}`}>{s.head}</p>
                    <div className="mt-3 flex items-center gap-4">
                      {r.teamId?.logoUrl ? (
                        <img src={r.teamId.logoUrl} alt="" className="size-12 shrink-0 object-contain" />
                      ) : (
                        <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-600">{name.slice(0, 2).toUpperCase()}</span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-lg font-bold">{name}</p>
                        <p className="text-[13px] text-slate-600">{extra.org}</p>
                      </div>
                    </div>
                  </div>
                  <div className="border-slate-200 lg:border-l lg:pl-[18px]">
                    <p className="text-[13px] font-semibold">{extra.role}</p>
                    <p className="my-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <Calendar size={12} /> Sent: {sent.toLocaleDateString()} • {sent.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-[11.5px] text-slate-600">{s.note}</p>
                  </div>
                  <div className="flex flex-col items-end gap-3 self-stretch">
                    <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium ${s.bg} ${s.badgeText || s.text}`}><Icon size={13} /> {s.badge}</span>
                    <div className="mt-auto flex flex-wrap justify-end gap-2.5">
                      {key === 'approved' && <>
                        <Link to="/dashboard/my-team" className={`${btn} bg-slate-900 text-white`}><Users size={14} /> View Team Roster</Link>
                        <button className={btn}>View Squad Details <ArrowRight size={14} /></button>
                      </>}
                      {key === 'pending' && <>
                        {withdraw(r, 'Withdraw Request')}
                        <button className={btn}><MessageCircle size={14} /> Message Captain</button>
                      </>}
                      {key === 'trial' && <>
                        <button className={outline}><Calendar size={14} /> View Trial Details</button>
                        {withdraw(r, 'Withdraw')}
                      </>}
                      {['rejected', 'cancelled'].includes(key) && <button className={btn}>View Details <ArrowRight size={14} /></button>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-[22px] flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-3 text-[13px]">
          <Lightbulb size={16} className="shrink-0 text-indigo-600" />
          <span><b>Note:</b> You can play for one primary team in Division 1 at a time. Approved requests automatically add you to the active squad.</span>
        </p>
      </div>
    </div>
  );
}