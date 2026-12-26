import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shirt, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTeams, fetchTeam } from '../../store/action/teams.action';
import { clearTeamDetail } from '../../store/Slice/teamsSlice';
import { TYPE_LABEL } from '../../utils/errMsg';

// Player: the teams of MY group (outsiders see nothing)
export default function PlayerTeams() {
  const dispatch = useAppDispatch();
  const { list, listLoaded, detail } = useAppSelector((s) => s.teams);
  const [openId, setOpenId] = useState(null);

  useEffect(() => { dispatch(fetchTeams()); }, []);
  useEffect(() => {
    if (openId) dispatch(fetchTeam(openId));
    else dispatch(clearTeamDetail());
  }, [openId]);

  const open = detail && detail._id === openId ? detail : null;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-800">My teams</h1>
        <p className="text-sm text-slate-500">The teams of your group.</p>
      </div>

      {!list.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {!listLoaded ? 'Loading...' : (<>No teams to show. Teams appear here once you are in a group and it creates some. <Link to="/dashboard/my-group" className="text-indigo-600 hover:underline">My group</Link></>)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => (
            <button key={t._id} onClick={() => setOpenId(t._id)} className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-200 transition flex items-center gap-3">
              {t.logoUrl ? <img src={t.logoUrl} alt="" className="h-12 w-12 rounded-xl object-cover" /> : (
                <div className="h-12 w-12 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Shirt size={22} /></div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 truncate">{t.name}</p>
                <p className="text-xs text-slate-500">{t.playerCount} players</p>
                {t.isMember && <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">You are in this team</span>}
              </div>
            </button>
          ))}
        </div>
      )}

      {openId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <h3 className="font-semibold text-slate-800">{open?.name || 'Loading...'}</h3>
              <button onClick={() => setOpenId(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {open && !open.players?.length && <p className="p-8 text-center text-sm text-slate-500">No players yet.</p>}
              {(open?.players || []).map((p) => (
                <div key={p._id} className="flex items-center justify-between p-3">
                  <span className="text-sm text-slate-700">{p.userId?.name || 'Player'}</span>
                  <span className="text-xs text-slate-500">{TYPE_LABEL[p.playerType] || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}