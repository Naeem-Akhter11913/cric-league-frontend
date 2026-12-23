import { useEffect, useMemo } from 'react';
import { Inbox, Send, Shirt, UserRound } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getMyProfile } from '../../store/action/player.action';
// import { fetchMyRequests, fetchMyInvites } from '../../store/action/membership.action';
import { StatCard, Checklist } from '../../components/DashCards';
import { fetchMyInvites, fetchMyRequests } from '../../store/action/membership.action';

export default function PlayerHome() {
    const dispatch = useAppDispatch();
    const user = useAppSelector((s) => s.auth.user);
    const profile = useAppSelector((s) => s.players.profile);
    const { myRequests, myInvites } = useAppSelector((s) => s.membership);

    useEffect(() => {
        dispatch(getMyProfile());
        dispatch(fetchMyRequests());
        dispatch(fetchMyInvites({ status: 'pending' }));
    }, []);

    console.log("myInvitesmyInvites",myInvites)

    const pendingRequests = myRequests.filter((r) => r.status === 'pending').length;
    const team = profile?.currentTeam;

    // how much of the profile is filled in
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
                <p className="text-sm text-slate-500">{team ? `You play for ${team.name}.` : 'You are a free agent. Join a team to get started.'}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="My team" value={team?.name || 'Free agent'} sub={team ? 'View squad' : 'Find a team'} icon={Shirt} to={team ? '/dashboard/my-team' : '/dashboard/find-teams'} bg="#ECFDF5" fg="#16A34A" />
                <StatCard label="Invitations" value={myInvites.length} sub="Waiting for your answer" icon={Inbox} to="/dashboard/invitations" bg="#FFF7ED" fg="#EA580C" />
                <StatCard label="My requests" value={pendingRequests} sub="Pending with captains" icon={Send} to="/dashboard/my-requests" bg="#EFF6FF" fg="#2563EB" />
                <StatCard label="Profile" value={`${completeness}%`} sub="Complete" icon={UserRound} to="/dashboard/profile" />
            </div>

            <Checklist
                title="Get started"
                items={[
                    { label: 'Complete your profile', hint: 'Role, batting and bowling style help captains pick you', to: '/dashboard/profile', done: completeness === 100 },
                    { label: 'Join a team', hint: 'Send a request or accept an invitation', to: team ? '/dashboard/my-team' : '/dashboard/find-teams', done: !!team },
                    { label: 'See tournaments', hint: 'Your captain registers the team', to: '/dashboard/browse-tournaments', done: null },
                ]}
            />
        </div>
    );
}