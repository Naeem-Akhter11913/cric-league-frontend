import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, AlertTriangle, ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchTeams, fetchTeam } from "../../store/action/teams.action";
import { clearTeamDetail } from "../../store/Slice/teamsSlice";
import PlayingXI from "../PlayingXI";

// Captain + organizer: pick one of MY teams, then build its Playing XI with your existing builder.
export default function CaptainPlayingXI() {
  const dispatch = useAppDispatch();
  const { list, listLoaded, detail } = useAppSelector((s) => s.teams);
  const [teamId, setTeamId] = useState("");

  useEffect(() => {
    dispatch(fetchTeams());
    return () => {
      dispatch(clearTeamDetail());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!teamId && list.length) setTeamId(list[0]._id);
  }, [list, teamId]);
  useEffect(() => {
    if (teamId) dispatch(fetchTeam(teamId));
  }, [teamId, dispatch]);

  const team = detail && detail._id === teamId ? detail : null;
  const mergedTeams = list.map((t) => (team && t._id === team._id ? team : t));

  if (listLoaded && !list.length) {
    return (
      <div className="h-full overflow-y-auto bg-[#F7F7F9] p-6">
        <div className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Shield size={22} />
          </div>
          <p className="text-base font-bold text-slate-900">Create a team first</p>
          <p className="mt-1 mb-5 text-sm text-slate-500">
            A Playing XI is picked from a private team&apos;s squad.
          </p>
          <Link
            to="/dashboard/teams"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Go to My teams
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F9]">
      {team && team.players.length < 11 && (
        <div className="mx-auto max-w-[1500px] px-4 pt-4 sm:px-6 lg:px-8">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
            <AlertTriangle size={14} className="shrink-0 text-amber-600" />
            <span>Only {team.players.length} players in squad (11 needed).</span>
            <Link
              to={`/dashboard/teams/${team._id}`}
              className="font-semibold underline underline-offset-2 hover:text-amber-950"
            >
              Edit squad
            </Link>
          </div>
        </div>
      )}

      {!team ? (
        <div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-5 animate-pulse lg:grid-cols-[380px_1fr]">
            <div className="h-96 rounded-2xl border border-slate-200 bg-white" />
            <div className="h-96 rounded-2xl border border-slate-200 bg-white" />
          </div>
        </div>
      ) : (
        <PlayingXI
          key={team._id}
          teams={mergedTeams}
          initialTeamId={team._id}
          onTeamChange={(nextId) => setTeamId(nextId)}
        />
      )}
    </div>
  );
}