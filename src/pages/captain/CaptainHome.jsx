import { useEffect } from 'react';
import { ClipboardCheck, Inbox, Trophy, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyTeam, fetchMyRegistrations, fetchTournaments } from '../../store/action/captain.action';
import { fetchIncomingRequests } from '../../store/action/membership.action';
import { StatCard, Checklist } from '../../components/DashCards';

const MIN_SQUAD = 11;

export default function CaptainHome() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { myTeam, teamLoaded, registrations, tournaments } = useAppSelector((s) => s.captain);
  const { incoming } = useAppSelector((s) => s.membership);

  useEffect(() => {
    dispatch(fetchMyTeam());
    dispatch(fetchMyRegistrations());
    dispatch(fetchTournaments({ status: 'registration_open', limit: 50 }));
    dispatch(fetchIncomingRequests({ status: 'pending' }));
  }, []);

  const roster = myTeam?.players?.length || 0;
  const entries = (s) => registrations.filter((r) => r.approvalStatus === s).length;
  const pending = entries('pending');
  const approved = entries('approved');
  const hasEntry = pending + approved > 0;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Welcome, {user?.name?.split(' ')[0] || 'captain'}</h1>
        <p className="text-sm text-slate-500">
          {!teamLoaded ? ' ' : myTeam ? `You captain ${myTeam.name}.` : 'Create your team to get started.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Squad" value={`${roster} / ${MIN_SQUAD}+`} sub={roster >= MIN_SQUAD ? 'Ready to register' : `${Math.max(0, MIN_SQUAD - roster)} more needed`} icon={Users} to="/dashboard/team" bg="#ECFDF5" fg="#16A34A" />
        <StatCard label="Join requests" value={incoming.length} sub="Waiting for you" icon={Inbox} to="/dashboard/join-requests" bg="#FFF7ED" fg="#EA580C" />
        <StatCard label="Open tournaments" value={tournaments.length} sub="Accepting teams now" icon={Trophy} to="/dashboard/browse-tournaments" bg="#EFF6FF" fg="#2563EB" />
        <StatCard label="My entries" value={`${approved} approved`} sub={`${pending} pending`} icon={ClipboardCheck} to="/dashboard/registrations" />
      </div>

      <Checklist
        title="Next steps"
        items={[
          { label: 'Create your team', to: '/dashboard/team', done: !!myTeam },
          { label: `Build a squad of ${MIN_SQUAD} players`, hint: 'Approve join requests or invite free agents', to: roster ? '/dashboard/join-requests' : '/dashboard/find-players', done: roster >= MIN_SQUAD },
          { label: 'Enter a tournament', hint: 'The organizer approves your entry', to: '/dashboard/browse-tournaments', done: hasEntry },
          { label: 'Pick your Playing XI', to: '/dashboard/playing-xi', done: null },
        ]}
      />
    </div>
  );
}