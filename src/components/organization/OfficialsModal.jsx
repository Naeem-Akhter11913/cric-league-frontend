import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../model/Modal';
import axiosInstance from '../../api/axiosInstance';

const inputCls = 'w-full h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';
const Label = ({ children }) => <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">{children}</label>;

// The organizer picks WHO works a match: scorer (required), umpires, TV umpire, referee.
// <OfficialsModal match={card} lookups={data.lookups} onClose={...} onSaved={...} />
export default function OfficialsModal({ match, lookups, onClose, onSaved }) {
  const o = match.officials;
  const [f, setF] = useState({
    scorerId: o.scorer?._id || '',
    umpire1: o.umpires[0] || '',
    umpire2: o.umpires[1] || '',
    tvUmpire: o.tvUmpire || '',
    matchReferee: o.matchReferee || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  // keep the current scorer in the list even if he was deactivated since
  const scorers = [...lookups.scorers];
  if (o.scorer && !scorers.some((s) => s._id === o.scorer._id)) scorers.unshift(o.scorer);

  const submit = async () => {
    if (!f.scorerId) return setError('Pick a scorer. The scorer starts and runs the scoring.');
    setError('');
    setSaving(true);
    try {
      await axiosInstance.patch(`/matches/${match._id}/officials`, {
        scorerId: f.scorerId,
        umpires: [f.umpire1, f.umpire2].map((n) => n.trim()).filter(Boolean),
        tvUmpire: f.tvUmpire.trim(),
        matchReferee: f.matchReferee.trim(),
      });
      toast.success('Officials updated');
      onSaved();
    } catch (e) {
      const msg = e.response?.data?.message || 'Could not update the officials';
      setError(msg); // e.g. "Kumar is already assigned to Reds vs Blues around that time"
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} islogin>
      <div className="w-full min-w-[min(90vw,480px)] max-w-lg">
        <h2 className="text-lg font-bold text-gray-900">Match officials</h2>
        <p className="mb-4 text-sm text-gray-500">{match.teamA.name} vs {match.teamB.name}</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Scorer (required)</Label>
            <select value={f.scorerId} onChange={(e) => set('scorerId', e.target.value)} className={inputCls}>
              <option value="">Select a scorer</option>
              {scorers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <p className="mt-1 text-xs text-gray-400">He logs in, starts the match and controls all the scoring.</p>
          </div>
          <div>
            <Label>Umpire 1</Label>
            <input list="umpire-names" value={f.umpire1} onChange={(e) => set('umpire1', e.target.value)} placeholder="Kumar" className={inputCls} />
          </div>
          <div>
            <Label>Umpire 2</Label>
            <input list="umpire-names" value={f.umpire2} onChange={(e) => set('umpire2', e.target.value)} placeholder="Ramesh" className={inputCls} />
          </div>
          <div>
            <Label>TV umpire (optional)</Label>
            <input list="tv-names" value={f.tvUmpire} onChange={(e) => set('tvUmpire', e.target.value)} placeholder="Siddharth" className={inputCls} />
          </div>
          <div>
            <Label>Match referee (optional)</Label>
            <input list="referee-names" value={f.matchReferee} onChange={(e) => set('matchReferee', e.target.value)} placeholder="Mr. Rao" className={inputCls} />
          </div>
        </div>

        <datalist id="umpire-names">{lookups.umpires.map((n) => <option key={n} value={n} />)}</datalist>
        <datalist id="tv-names">{lookups.tvUmpires.map((n) => <option key={n} value={n} />)}</datalist>
        <datalist id="referee-names">{lookups.referees.map((n) => <option key={n} value={n} />)}</datalist>

        {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}

        <div className="mt-5 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
          <button onClick={onClose} className="h-10 rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={submit} disabled={saving} className="h-10 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save officials'}
          </button>
        </div>
      </div>
    </Modal>
  );
}