import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getMyProfile, updateMyProfile } from '../../store/action/player.action';

const TYPES = [
  { value: 'batter', label: 'Batter' },
  { value: 'bowler', label: 'Bowler' },
  { value: 'all_rounder', label: 'All-rounder' },
  { value: 'wicket_keeper', label: 'Wicket-keeper' },
];
const AVAILABILITY = ['Available', 'Injured', 'Unavailable', 'Rested', 'Retired'];

const EMPTY = {
  personalInfo: { dob: '', gender: '', city: '', country: '' },
  battingStyle: '', bowlingStyle: '', playerType: '', isWicketKeeper: false, availability: 'Available',
};

// the backend rejects empty strings for dates, so only send what the player filled in
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));

const inputCls = 'w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';
const Field = ({ label, children }) => (
  <label className="block">
    <span className="block text-xs font-medium text-slate-500 mb-1.5">{label}</span>
    {children}
  </label>
);

export default function PlayerProfile() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { profile, loading } = useAppSelector((s) => s.players);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!profile) dispatch(getMyProfile()); }, []);

  useEffect(() => {
    if (!profile) return;
    const p = profile.personalInfo || {};
    setForm({
      personalInfo: { dob: p.dob ? String(p.dob).slice(0, 10) : '', gender: p.gender || '', city: p.city || '', country: p.country || '' },
      battingStyle: profile.battingStyle || '',
      bowlingStyle: profile.bowlingStyle || '',
      playerType: profile.playerType || '',
      isWicketKeeper: !!profile.isWicketKeeper,
      availability: profile.availability || 'Available',
    });
  }, [profile]);

  const setInfo = (k) => (e) => setForm((f) => ({ ...f, personalInfo: { ...f.personalInfo, [k]: e.target.value } }));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const personalInfo = clean(form.personalInfo);
    const payload = {
      ...(Object.keys(personalInfo).length && { personalInfo }),
      ...clean({ battingStyle: form.battingStyle, bowlingStyle: form.bowlingStyle, playerType: form.playerType, availability: form.availability }),
      isWicketKeeper: form.isWicketKeeper,
    };
    setSaving(true);
    try {
      await dispatch(updateMyProfile(payload)).unwrap();
      toast.success('Profile saved');
    } catch (msg) {
      toast.error(typeof msg === 'string' ? msg : 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const teamName = profile?.currentTeam?.name;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-800">{user?.name}</h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${teamName ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
            {teamName ? `Team: ${teamName}` : 'Free agent'}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Personal information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date of birth"><input type="date" value={form.personalInfo.dob} onChange={setInfo('dob')} className={inputCls} /></Field>
            <Field label="Gender">
              <select value={form.personalInfo.gender} onChange={setInfo('gender')} className={inputCls}>
                <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
              </select>
            </Field>
            <Field label="City"><input value={form.personalInfo.city} onChange={setInfo('city')} className={inputCls} /></Field>
            <Field label="Country"><input value={form.personalInfo.country} onChange={setInfo('country')} className={inputCls} /></Field>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Playing details</h2>
          <div className="mb-4 flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, playerType: t.value }))}
                className={`rounded-lg border px-3 py-2 text-sm transition ${form.playerType === t.value ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Batting style">
              <select value={form.battingStyle} onChange={set('battingStyle')} className={inputCls}>
                <option value="">Select</option><option value="right_hand">Right hand</option><option value="left_hand">Left hand</option>
              </select>
            </Field>
            <Field label="Bowling style"><input value={form.bowlingStyle} onChange={set('bowlingStyle')} placeholder="e.g. Right-arm fast" className={inputCls} /></Field>
            <Field label="Availability">
              <select value={form.availability} onChange={set('availability')} className={inputCls}>
                {AVAILABILITY.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Field>
            <label className="flex items-center gap-2 pt-6 text-sm text-slate-600">
              <input type="checkbox" checked={form.isWicketKeeper} onChange={(e) => setForm((f) => ({ ...f, isWicketKeeper: e.target.checked }))} />
              I can keep wickets
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving || loading} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60">
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
