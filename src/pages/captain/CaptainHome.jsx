// // import { useEffect } from 'react';
// // import { ClipboardCheck, Inbox, Trophy, Users } from 'lucide-react';
// // import { useAppDispatch, useAppSelector } from '../../store/hooks';
// // import { fetchMyTeam, fetchMyRegistrations, fetchTournaments } from '../../store/action/captain.action';
// // import { fetchIncomingRequests } from '../../store/action/membership.action';
// // import { StatCard, Checklist } from '../../components/DashCards';

// // const MIN_SQUAD = 11;

// // export default function CaptainHome() {
// //   const dispatch = useAppDispatch();
// //   const user = useAppSelector((s) => s.auth.user);
// //   const { myTeam, teamLoaded, registrations, tournaments } = useAppSelector((s) => s.captain);
// //   const { incoming } = useAppSelector((s) => s.membership);

// //   useEffect(() => {
// //     dispatch(fetchMyTeam());
// //     dispatch(fetchMyRegistrations());
// //     dispatch(fetchTournaments({ status: 'registration_open', limit: 50 }));
// //     dispatch(fetchIncomingRequests({ status: 'pending' }));
// //   }, []);

// //   const roster = myTeam?.players?.length || 0;
// //   const entries = (s) => registrations.filter((r) => r.approvalStatus === s).length;
// //   const pending = entries('pending');
// //   const approved = entries('approved');
// //   const hasEntry = pending + approved > 0;

// //   return (
// //     <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
// //       <div>
// //         <h1 className="text-xl font-bold text-slate-800">Welcome, {user?.name?.split(' ')[0] || 'captain'}</h1>
// //         <p className="text-sm text-slate-500">
// //           {!teamLoaded ? ' ' : myTeam ? `You captain ${myTeam.name}.` : 'Create your team to get started.'}
// //         </p>
// //       </div>

// //       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
// //         <StatCard label="Squad" value={`${roster} / ${MIN_SQUAD}+`} sub={roster >= MIN_SQUAD ? 'Ready to register' : `${Math.max(0, MIN_SQUAD - roster)} more needed`} icon={Users} to="/dashboard/team" bg="#ECFDF5" fg="#16A34A" />
// //         <StatCard label="Join requests" value={incoming.length} sub="Waiting for you" icon={Inbox} to="/dashboard/join-requests" bg="#FFF7ED" fg="#EA580C" />
// //         <StatCard label="Open tournaments" value={tournaments.length} sub="Accepting teams now" icon={Trophy} to="/dashboard/browse-tournaments" bg="#EFF6FF" fg="#2563EB" />
// //         <StatCard label="My entries" value={`${approved} approved`} sub={`${pending} pending`} icon={ClipboardCheck} to="/dashboard/registrations" />
// //       </div>

// //       <Checklist
// //         title="Next steps"
// //         items={[
// //           { label: 'Create your team', to: '/dashboard/team', done: !!myTeam },
// //           { label: `Build a squad of ${MIN_SQUAD} players`, hint: 'Approve join requests or invite free agents', to: roster ? '/dashboard/join-requests' : '/dashboard/find-players', done: roster >= MIN_SQUAD },
// //           { label: 'Enter a tournament', hint: 'The organizer approves your entry', to: '/dashboard/browse-tournaments', done: hasEntry },
// //           { label: 'Pick your Playing XI', to: '/dashboard/playing-xi', done: null },
// //         ]}
// //       />
// //     </div>
// //   );
// // }


// import { useEffect } from 'react';
// import { ClipboardCheck, Inbox, Trophy, Users } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '../../store/hooks';
// import { fetchMyRegistrations, fetchTournaments } from '../../store/action/captain.action';
// import { fetchMembers, fetchIncoming } from '../../store/action/group.action';
// import { StatCard, Checklist } from '../../components/DashCards';

// const MIN_GROUP = 11;

// export default function CaptainHome() {
//   const dispatch = useAppDispatch();
//   const user = useAppSelector((s) => s.auth.user);
//   const { registrations, tournaments } = useAppSelector((s) => s.captain);
//   const { members, incoming } = useAppSelector((s) => s.group);

//   useEffect(() => {
//     dispatch(fetchMembers({ limit: 1 }));              // only the total is needed
//     dispatch(fetchIncoming({ status: 'pending' }));
//     dispatch(fetchTournaments({ status: 'registration_open', limit: 50 }));
//     dispatch(fetchMyRegistrations());
//   }, []);

//   const count = (s) => registrations.filter((r) => r.approvalStatus === s).length;
//   const approved = count('approved');
//   const pending = count('pending');

//   return (
//     <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
//       <div>
//         <h1 className="text-xl font-bold text-slate-800">Welcome, {user?.name?.split(' ')[0] || 'captain'}</h1>
//         <p className="text-sm text-slate-500">Build your group, then create teams from it.</p>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <StatCard label="Internal players" value={members.total} sub={members.total >= MIN_GROUP ? 'Enough for a team' : `${MIN_GROUP - members.total} more for a full team`} icon={Users} to="/dashboard/members" bg="#ECFDF5" fg="#16A34A" />
//         <StatCard label="Join requests" value={incoming.length} sub="Waiting for you" icon={Inbox} to="/dashboard/group-requests" bg="#FFF7ED" fg="#EA580C" />
//         <StatCard label="Open tournaments" value={tournaments.length} sub="Accepting teams now" icon={Trophy} to="/dashboard/browse-tournaments" bg="#EFF6FF" fg="#2563EB" />
//         <StatCard label="My entries" value={`${approved} approved`} sub={`${pending} pending`} icon={ClipboardCheck} to="/dashboard/registrations" />
//       </div>

//       <Checklist
//         title="Next steps"
//         items={[
//           { label: `Build your group (${MIN_GROUP}+ players)`, hint: 'Invite outside players or approve join requests', to: members.total ? '/dashboard/members' : '/dashboard/outsiders', done: members.total >= MIN_GROUP },
//           { label: 'Review join requests', to: '/dashboard/group-requests', done: null },
//           { label: 'Enter a tournament', hint: 'The organizer approves your entry', to: '/dashboard/browse-tournaments', done: pending + approved > 0 },
//         ]}
//       />
//     </div>
//   );
// }


import { useEffect } from 'react';
import { ClipboardCheck, Shirt, Trophy, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyRegistrations, fetchTournaments } from '../../store/action/captain.action';
import { fetchMembers, fetchIncoming } from '../../store/action/group.action';
import { fetchTeams } from '../../store/action/teams.action';
import { StatCard, Checklist } from '../../components/DashCards';

const MIN_SQUAD = 11;

export default function CaptainHome() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { registrations, tournaments } = useAppSelector((s) => s.captain);
  const { members, incoming } = useAppSelector((s) => s.group);
  const { list: teams } = useAppSelector((s) => s.teams);

  useEffect(() => {
    dispatch(fetchMembers({ limit: 1 }));              // only the total is needed
    dispatch(fetchIncoming({ status: 'pending' }));
    dispatch(fetchTeams());
    dispatch(fetchTournaments({ status: 'registration_open', limit: 50 }));
    dispatch(fetchMyRegistrations());
  }, []);

  const count = (s) => registrations.filter((r) => r.approvalStatus === s).length;
  const approved = count('approved');
  const pending = count('pending');
  const readyTeam = teams.some((t) => t.playerCount >= MIN_SQUAD);

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Welcome, {user?.name?.split(' ')[0] || 'captain'}</h1>
        <p className="text-sm text-slate-500">Build your group, create teams from it, then enter tournaments.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Internal players" value={members.total} sub={incoming.length ? `${incoming.length} join request${incoming.length > 1 ? 's' : ''} waiting` : 'In your group'} icon={Users} to="/dashboard/members" bg="#ECFDF5" fg="#16A34A" />
        <StatCard label="Teams" value={teams.length} sub={readyTeam ? 'Ready to enter a tournament' : `A team needs ${MIN_SQUAD}+ players`} icon={Shirt} to="/dashboard/teams" bg="#FFF7ED" fg="#EA580C" />
        <StatCard label="Open tournaments" value={tournaments.length} sub="Accepting teams now" icon={Trophy} to="/dashboard/browse-tournaments" bg="#EFF6FF" fg="#2563EB" />
        <StatCard label="My entries" value={`${approved} approved`} sub={`${pending} pending`} icon={ClipboardCheck} to="/dashboard/registrations" />
      </div>

      <Checklist
        title="Next steps"
        items={[
          { label: 'Add players to your group', hint: 'Invite outside players or approve join requests', to: members.total ? '/dashboard/members' : '/dashboard/outsiders', done: members.total >= MIN_SQUAD },
          { label: 'Create a team', hint: 'You can create several teams from your group', to: '/dashboard/teams', done: teams.length > 0 },
          { label: `Pick ${MIN_SQUAD}+ players for a team`, to: teams[0] ? `/dashboard/teams/${teams[0]._id}` : '/dashboard/teams', done: readyTeam },
          { label: 'Enter a tournament', hint: 'The organizer approves your entry', to: '/dashboard/browse-tournaments', done: pending + approved > 0 },
          { label: 'Pick a Playing XI', to: '/dashboard/playing-xi', done: null },
        ]}
      />
    </div>
  );
}