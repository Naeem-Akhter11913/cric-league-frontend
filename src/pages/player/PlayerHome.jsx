// import { useEffect, useMemo, useState } from 'react';
// import { Link } from 'react-router-dom';
// import {
//     Inbox, Send, Shirt, Pencil, Plus, ArrowRight, ArrowUpRight, X, Check, Filter,
//     ChartColumn, ChartLine, Users, Radio, Star,
// } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { getMyProfile } from '../../store/action/player.action';
// import { fetchMyInvites, fetchMyRequests } from '../../store/action/membership.action';

// // Add the route for each tab here. Tabs without a route are not clickable yet.
// const TABS = [{ label: 'Overview' }, { label: 'Squad Stats' }, { label: 'Match Center' }, { label: 'Schedule' }];

// // SAMPLE DATA: replace with your matches from the API
// const MATCHES = [
//     { id: 1, status: 'live', meta: '1st Innings • Over 14.3', tournament: 'T20 Premier League', stage: 'Group Stage • Match #12', title: 'New Team', score: '124/3', opponent: 'Royal Strikers (To Bat)', info: 'Target: 175 • Run Rate: 8.55 • player1: 34*(18)' },
//     { id: 2, status: 'upcoming', meta: 'Tomorrow, 3:30 PM', startsIn: 'Starts in 16h 45m', tournament: 'Weekend Championship Cup', stage: 'Round 3', title: 'New Team vs Falcons CC', info: 'Venue: County Ground • Match Referee Assigned' },
//     { id: 3, status: 'completed', meta: 'Result', tournament: 'Summer League', stage: 'Match #8', title: 'New Team 172/6 (20 ov) beat Thunderbolts 158/9 (20 ov) by 14 runs', info: 'player1 (45 off 26 & 2/18) • Player of the Match', star: true },
//     { id: 4, status: 'upcoming', meta: 'Sunday, 10:00 AM', tournament: 'Summer League', stage: 'Match #9', title: 'New Team vs City XI', info: 'Venue: Central Park' },
//     { id: 5, status: 'completed', meta: 'Result', tournament: 'T20 Premier League', stage: 'Match #7', title: 'New Team lost to Warriors by 3 wickets', info: 'player1 (21 off 17)' },
// ];

// const STATUS = {
//     live: { label: 'LIVE', cls: 'bg-red-50 border-red-100 text-red-700' },
//     upcoming: { label: 'UPCOMING', cls: 'bg-blue-50 border-blue-100 text-blue-700' },
//     completed: { label: 'COMPLETED', cls: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
// };

// const card = 'rounded-xl border border-slate-200 bg-white shadow-sm';
// const outline = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 h-8 text-sm font-medium text-slate-800 hover:bg-slate-50';
// const pill = 'rounded-full border px-2.5 py-0.5 text-xs';
// const green = `${pill} border-emerald-100 bg-emerald-50 text-emerald-700`;

// function Stat({ label, value, sub, to, corner, children }) {
//     return (
//         <div className={`${card} flex flex-col justify-between gap-4 p-4`}>
//             <div className="flex items-start justify-between gap-2">
//                 <Link to={to} className="min-w-0">
//                     <p className="text-xs text-slate-600">{label}</p>
//                     <p className="truncate text-xl font-bold text-slate-900">{value}</p>
//                     <p className="text-xs text-slate-600">{sub}</p>
//                 </Link>
//                 {corner}
//             </div>
//             {children}
//         </div>
//     );
// }

// export default function PlayerHome() {
//     const dispatch = useAppDispatch();
//     const user = useAppSelector((s) => s.auth.user);
//     const profile = useAppSelector((s) => s.players.profile);
//     const { myRequests, myInvites } = useAppSelector((s) => s.membership);

//     const [tab, setTab] = useState('all');
//     const [tournament, setTournament] = useState('');
//     const [showSteps, setShowSteps] = useState(true);

//     useEffect(() => {
//         dispatch(getMyProfile());
//         dispatch(fetchMyRequests());
//         dispatch(fetchMyInvites({ status: 'pending' }));
//     }, []);

//     const pendingRequests = myRequests.filter((r) => r.status === 'pending').length;
//     const team = profile?.currentTeam;

//     // how much of the profile is filled in
//     const completeness = useMemo(() => {
//         if (!profile) return 0;
//         const i = profile.personalInfo || {};
//         const fields = [profile.playerType, profile.battingStyle, profile.bowlingStyle, i.dob, i.gender, i.city, i.country];
//         return Math.round((fields.filter(Boolean).length / fields.length) * 100);
//     }, [profile]);

//     const name = user?.name?.split(' ')[0] || 'player';
//     const members = team?.players || team?.members || [];

//     const steps = [
//         { label: 'Complete your profile', hint: 'Role, batting and bowling style help captains pick you', to: '/dashboard/profile', done: completeness === 100, badge: 'Completed' },
//         { label: 'Join a team', hint: 'Send a request or accept an invitation', to: team ? '/dashboard/my-team' : '/dashboard/find-teams', done: !!team, badge: `Joined ${team?.name}` },
//         { label: 'See tournaments', hint: 'Your captain registers the team', to: '/dashboard/browse-tournaments', done: null },
//     ];
//     const doneCount = steps.filter((s) => s.done).length;
//     const percent = Math.floor((doneCount / steps.length) * 100);

//     const count = (s) => MATCHES.filter((m) => m.status === s).length;
//     const tabs = [['all', 'All', MATCHES.length], ['live', 'Live', count('live')], ['upcoming', 'Upcoming', count('upcoming')], ['completed', 'Completed', count('completed')]];
//     const matches = MATCHES.filter((m) => (tab === 'all' || m.status === tab) && (!tournament || m.tournament === tournament));

//     return (
//         <div className="h-full overflow-y-auto bg-slate-50 p-4 sm:p-6 space-y-5">
//             <div className="flex flex-wrap items-center justify-between gap-3">
//                 <div>
//                     <h1 className="text-xl font-bold text-slate-900">Welcome, {name}</h1>
//                     <div className="mt-1 flex flex-wrap items-center gap-3">
//                         <p className="text-sm text-slate-600">{team ? `You play for ${team.name}.` : 'You are a free agent. Join a team to get started.'}</p>
//                         {team && <span className={green}>Active squad • {team.name}</span>}
//                     </div>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-3">
//                     <nav className="flex flex-wrap rounded-lg bg-slate-100 p-0.5 text-[13px] text-slate-600">
//                         {TABS.map((t, i) => {
//                             const cls = `rounded-md px-3 py-1.5 ${i === 0 ? 'bg-white font-medium text-slate-900 shadow-sm' : ''}`;
//                             return t.to ? <Link key={t.label} to={t.to} className={cls}>{t.label}</Link> : <span key={t.label} className={cls}>{t.label}</span>;
//                         })}
//                     </nav>
//                     <Link to="/dashboard/profile" className={outline}>Edit Profile <Pencil size={14} /></Link>
//                 </div>
//             </div>

//             <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//                 <Stat label="My team" value={team?.name || 'Free agent'} sub={team ? 'Squad members' : 'No team yet'} to={team ? '/dashboard/my-team' : '/dashboard/find-teams'}
//                     corner={team ? <span className={green}>● Active</span> : <Shirt size={20} className="text-slate-400" />}>
//                     <div className="flex h-8 items-center justify-between rounded-lg bg-slate-50 px-2 text-xs">
//                         <div className="flex items-center gap-2 text-slate-600">
//                             <div className="flex -space-x-1.5">
//                                 {members.slice(0, 4).map((m, i) => (
//                                     <span key={m._id || i} className="grid size-5 place-items-center rounded-full border border-white bg-slate-300 text-[10px] font-semibold">
//                                         {(m.name || m.user?.name || '?')[0]}
//                                     </span>
//                                 ))}
//                             </div>
//                             {members.length > 4 && <span>+{members.length - 4} members</span>}
//                         </div>
//                         <Link to={team ? '/dashboard/my-team' : '/dashboard/find-teams'} className="flex items-center gap-1 font-medium text-violet-700">
//                             {team ? 'View squad' : 'Find a team'} <ArrowRight size={14} />
//                         </Link>
//                     </div>
//                 </Stat>
//                 <Stat label="Invitations" value={myInvites.length} to="/dashboard/invitations"
//                     sub={myInvites.length ? 'Waiting for your answer' : 'All caught up! Check incoming invites'}
//                     corner={<span className="rounded-lg bg-slate-100 p-2.5 text-slate-600"><Inbox size={20} /></span>}>
//                     <Link to="/dashboard/find-teams" className={outline}><Plus size={14} /> Search Teams</Link>
//                 </Stat>
//                 <Stat label="My requests" value={pendingRequests} sub="Pending with captains" to="/dashboard/my-requests"
//                     corner={<span className="rounded-lg bg-blue-50 p-2.5 text-blue-600"><Send size={20} /></span>}>
//                     <Link to="/dashboard/find-teams" className={outline}>New Request <Plus size={14} /></Link>
//                 </Stat>
//                 <Stat label="Profile" value={`${completeness}%`} sub="Complete" to="/dashboard/profile"
//                     corner={<span className="size-12 rounded-full" style={{ background: `conic-gradient(#10b981 0 ${completeness / 2}%, #8b5cf6 0 ${completeness}%, #e2e8f0 0)`, mask: 'radial-gradient(circle, transparent 18px, #000 19px)' }} />}>
//                     <Link to="/dashboard/profile" className={outline}>Update Profile</Link>
//                 </Stat>
//             </div>

//             {showSteps && (
//                 <section className={card}>
//                     <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 px-4 py-3">
//                         <h2 className="mr-auto text-sm font-semibold">Get started</h2>
//                         <div className="w-full max-w-[350px] text-xs">
//                             <div className="mb-1 flex justify-between">
//                                 <span>{doneCount}/{steps.length} steps completed</span>
//                                 <span className="text-slate-500">{percent}% Complete</span>
//                             </div>
//                             <div className="h-1.5 rounded-full bg-slate-200">
//                                 <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${percent}%` }} />
//                             </div>
//                         </div>
//                         <button onClick={() => setShowSteps(false)} className="flex items-center gap-2 text-[13px] text-slate-600">Dismiss <X size={14} /></button>
//                     </div>
//                     <div className="grid gap-4 p-4 lg:grid-cols-3">
//                         {steps.map((s) => (
//                             <div key={s.label} className="flex flex-wrap items-center gap-3">
//                                 {s.done
//                                     ? <span className="grid size-[18px] place-items-center rounded-full bg-emerald-500 text-white"><Check size={12} strokeWidth={3} /></span>
//                                     : <span className="size-[18px] rounded-full border-4 border-violet-100 bg-violet-500" />}
//                                 <Link to={s.to} className="min-w-0 flex-1">
//                                     <p className="text-sm font-medium">{s.label}</p>
//                                     <p className="text-xs text-slate-600">{s.hint}</p>
//                                 </Link>
//                                 {s.done && <span className={green}>{s.badge}</span>}
//                                 {s.done === null && (
//                                     <Link to={s.to} className="flex h-8 items-center gap-2 rounded-lg bg-violet-600 px-3 text-[13px] font-medium text-white hover:bg-violet-700">
//                                         Explore Tournaments <ArrowRight size={14} />
//                                     </Link>
//                                 )}
//                             </div>
//                         ))}
//                     </div>
//                 </section>
//             )}

//             <section>
//                 <h2 className="mb-2 text-sm font-semibold">Matches</h2>
//                 <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
//                     <div className="flex flex-wrap gap-2 text-[13px]">
//                         {tabs.map(([key, label, n]) => (
//                             <button key={key} onClick={() => setTab(key)} className={`rounded-full px-3 py-1.5 ${tab === key ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
//                                 {label} ({n})
//                             </button>
//                         ))}
//                     </div>
//                     <div className="flex flex-wrap gap-3">
//                         <label className={outline}>
//                             <Filter size={14} />
//                             <select value={tournament} onChange={(e) => setTournament(e.target.value)} className="bg-transparent outline-none">
//                                 <option value="">Filter by Tournament</option>
//                                 {[...new Set(MATCHES.map((m) => m.tournament))].map((t) => <option key={t}>{t}</option>)}
//                             </select>
//                         </label>
//                         <button className={outline}><Plus size={14} /> Schedule Friendly</button>
//                     </div>
//                 </div>

//                 <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
//                     {matches.map((m) => (
//                         <article key={m.id} className={`${card} flex flex-col gap-2 p-4 text-xs text-slate-600`}>
//                             <div className="flex items-center justify-between gap-2">
//                                 <span className={`${pill} ${STATUS[m.status].cls}`}><b>● {STATUS[m.status].label}</b> • {m.meta}</span>
//                                 {m.startsIn && <span className="rounded-full bg-slate-100 px-2.5 py-0.5">{m.startsIn}</span>}
//                             </div>
//                             <p>{m.tournament} • {m.stage}</p>
//                             <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
//                                 <Shirt size={20} className="fill-sky-400 text-sky-600" />
//                                 {m.title}
//                                 {m.score && <span className="rounded-md bg-red-50 px-2 text-red-700">{m.score}</span>}
//                                 {m.opponent && <><span className="font-normal text-slate-500">vs</span>{m.opponent}</>}
//                             </div>
//                             <p className="flex items-center gap-1.5">{m.star && <Star size={14} className="fill-amber-400 text-amber-400" />}{m.info}</p>
//                             <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
//                                 {m.status === 'live' && <>
//                                     <button className={outline}><ChartColumn size={14} /> Live Scorecard <ArrowUpRight size={14} /></button>
//                                     <button className="flex items-center gap-1.5 text-[13px] font-medium text-violet-700"><Radio size={14} /> Follow Live</button>
//                                 </>}
//                                 {m.status === 'upcoming' && <>
//                                     <button className={outline}><Users size={14} /> View Squad Lineup</button>
//                                     <button className={outline}>Match Details <ArrowRight size={14} /></button>
//                                 </>}
//                                 {m.status === 'completed' && <button className={outline}><ChartLine size={14} /> View Full Scorecard</button>}
//                             </div>
//                         </article>
//                     ))}
//                 </div>
//                 {!matches.length && <p className="py-8 text-center text-sm text-slate-500">No matches found.</p>}
//             </section>
//         </div>
//     );
// }



import { useEffect, useMemo } from 'react';
import { Inbox, Send, Users, UserRound } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getMyProfile } from '../../store/action/player.action';
import { fetchMyRequests, fetchMyInvites } from '../../store/action/group.action';
import { StatCard, Checklist } from '../../components/DashCards';
import { ROLE_LABEL } from '../../utils/errMsg';

export default function PlayerHome() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const profile = useAppSelector((s) => s.players.profile);
  const { myRequests, myInvites } = useAppSelector((s) => s.group);

  useEffect(() => {
    dispatch(getMyProfile());
    dispatch(fetchMyRequests());
    dispatch(fetchMyInvites({ status: 'pending' }));
  }, []);

  const group = profile?.forPlayer; // populated: { _id, name, role } or null
  const pendingRequests = myRequests.filter((r) => r.status === 'pending').length;

  const completeness = useMemo(() => {
    if (!profile) return 0;
    const i = profile.personalInfo || {};
    const fields = [profile.playerType, profile.battingStyle, profile.bowlingStyle, i.dob, i.gender, i.city, i.country];
    return Math.round((fields.filter(Boolean).length / fields.length) * 100);
  }, [profile]);

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Welcome, {user?.name?.split(' ')[0] || 'player'}</h1>
        <p className="text-sm text-slate-500">
          {group ? `You are in ${group.name}'s group.` : 'You are not in a group yet. Ask a captain or organizer to add you.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My group" value={group?.name || 'None'} sub={group ? ROLE_LABEL[group.role] : 'Find a group'} icon={Users} to="/dashboard/my-group" bg="#ECFDF5" fg="#16A34A" />
        <StatCard label="Invitations" value={myInvites.length} sub="Waiting for your answer" icon={Inbox} to="/dashboard/invitations" bg="#FFF7ED" fg="#EA580C" />
        <StatCard label="My requests" value={pendingRequests} sub="Pending" icon={Send} to="/dashboard/my-requests" bg="#EFF6FF" fg="#2563EB" />
        <StatCard label="Profile" value={`${completeness}%`} sub="Complete" icon={UserRound} to="/dashboard/profile" />
      </div>

      <Checklist
        title="Get started"
        items={[
          { label: 'Complete your profile', hint: 'Role, batting and bowling style help captains pick you', to: '/dashboard/profile', done: completeness === 100 },
          { label: 'Join a group', hint: 'Accept an invitation or ask a captain or organizer', to: '/dashboard/my-group', done: !!group },
          { label: 'See tournaments', to: '/dashboard/browse-tournaments', done: null },
        ]}
      />
    </div>
  );
}