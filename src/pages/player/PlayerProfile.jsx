import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Activity, ArrowUpRight, BadgeCheck, Calendar, Camera, Check, CircleSlash, ClipboardList, CircleUser,
  ExternalLink, Hand, IdCard, Lock, MapPin, Mars, Circle, Shirt, Slash, Venus, Swords, Zap,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getMyProfile, updateMyProfile } from '../../store/action/player.action';

const TYPES = [
  { value: 'batter', label: 'Batter', icon: Slash },
  { value: 'bowler', label: 'Bowler', icon: CircleSlash },
  { value: 'all_rounder', label: 'All-rounder', icon: Swords },
  { value: 'wicket_keeper', label: 'Wicket-keeper', icon: Hand },
];
const AVAILABILITY = ['Available', 'Injured', 'Unavailable', 'Rested', 'Retired'];
const GENDERS = [['Male', Mars], ['Female', Venus], ['Other', Circle]];
const BOWLING = ['Right Arm Fast', 'Left Arm Fast', 'Right Arm Medium', 'Left Arm Medium', 'Right Arm Off Spin', 'Right Arm Leg Spin', 'Left Arm Orthodox'];
const BANNER_URL = ''; // put your stadium image path here, e.g. '/images/stadium.jpg'
const SCALE = 1.25; // raise or lower to resize all text and spacing together

const EMPTY = {
  personalInfo: { dob: '', gender: '', city: '', country: '' },
  battingStyle: '', bowlingStyle: '', playerType: '', isWicketKeeper: false, availability: 'Available',
};

// the backend rejects empty strings for dates, so only send what the player filled in
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));

const inputCls = 'w-full h-[29px] rounded-md border border-slate-200 bg-white px-2.5 text-[11px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-300';
const cardCls = 'rounded-xl border border-slate-200 bg-white shadow-sm';
const pill = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold';

const Field = ({ label, icon: Icon, badge, children }) => (
  <label className="block">
    <span className="block text-[10px] text-slate-500 mb-1">{label}</span>
    <span className="relative block">
      {Icon && <Icon size={13} className="pointer-events-none absolute left-2.5 top-2 text-slate-500" />}
      {children}
      {badge && <span className="pointer-events-none absolute right-7 top-1.5">{badge}</span>}
    </span>
  </label>
);

export default function PlayerProfile() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { profile, loading } = useAppSelector((s) => s.players);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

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
    setSaved(false);
    try {
      await dispatch(updateMyProfile(payload)).unwrap();
      toast.success('Profile saved');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (msg) {
      toast.error(typeof msg === 'string' ? msg : 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const teamName = profile?.currentTeam?.name;
  const info = profile?.personalInfo || {};
  const fields = [profile?.playerType, profile?.battingStyle, profile?.bowlingStyle, info.dob, info.gender, info.city, info.country];
  const completeness = Math.round((fields.filter(Boolean).length / fields.length) * 100);
  const role = [TYPES.find((t) => t.value === form.playerType)?.label, form.isWicketKeeper && form.playerType !== 'wicket_keeper' && 'Keeper'].filter(Boolean).join(' • ');
  const initials = (user?.name || 'P').split(' ').length > 1
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : `${(user?.name || 'P')[0]}${user?.name?.match(/\d/)?.[0] || ''}`.toUpperCase();
  const pace = /fast|medium/i.test(form.bowlingStyle) ? 'Pace' : /spin|orthodox/i.test(form.bowlingStyle) ? 'Spin' : '';

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-4 text-slate-800">
      <form onSubmit={submit} style={{ zoom: SCALE }} className="mx-auto max-w-full space-y-[17px]">
        <div className={`${cardCls} relative overflow-hidden`}>
          <div
            className="h-[68px] bg-gradient-to-b from-slate-700 via-emerald-800 to-emerald-500 bg-cover bg-center"
            style={BANNER_URL ? { backgroundImage: `url(${BANNER_URL})` } : undefined}
          />
          <div className="flex flex-wrap items-end gap-5 px-5 pb-4">
            <div className="relative -mt-7 shrink-0">
              <div className="grid size-[102px] place-items-center rounded-full border-2 border-white bg-gradient-to-br from-indigo-600 to-violet-500 text-4xl font-bold text-white shadow-lg">{initials}</div>
              <button type="button" className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-md bg-slate-600/95 px-2 py-1 text-[10px] text-white">
                Change Photo <Camera size={11} />
              </button>
            </div>
            <div className="min-w-0 pt-4">
              <h1 className="text-[21px] font-bold leading-tight">{user?.name}</h1>
              <p className="flex items-center gap-1 text-xs text-slate-600">{user?.email} <BadgeCheck size={13} className="fill-indigo-600 text-white" /></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {role && <span className={`${pill} bg-indigo-50 text-indigo-700`}><Activity size={11} /> {role}</span>}
                <span className={`${pill} bg-emerald-50 text-emerald-700`}><Shirt size={11} /> {teamName ? `Team: ${teamName}` : 'Free agent'}</span>
              </div>
            </div>
          </div>

          <aside className={`${cardCls} m-3 p-3.5 text-[10px] shadow-lg sm:absolute sm:right-[17px] sm:top-[22px] sm:m-0 sm:w-[191px]`}>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-slate-600">Profile Completeness</p>
                <p><b className="text-base text-emerald-600">{completeness}%</b> Completed</p>
              </div>
              <span className="size-[35px] rounded-full" style={{ background: `conic-gradient(#10b981 ${completeness}%, #e2e8f0 0)`, mask: 'radial-gradient(circle, transparent 13px, #000 14px)' }} />
            </div>
            <button type="button" className="mt-3 flex w-full items-center gap-2"><CircleUser size={13} /> View Public Profile <ArrowUpRight size={12} className="ml-auto" /></button>
            <button type="button" className="mt-3.5 flex w-full items-center gap-2"><ClipboardList size={13} /> Activity Log <ExternalLink size={12} className="ml-auto" /></button>
          </aside>
        </div>

        <div className={`${cardCls} p-[17px]`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[13px] font-semibold"><IdCard size={16} className="text-indigo-600" /> Personal Information</h2>
            <span className={`${pill} border border-amber-200 bg-amber-50 !font-normal text-amber-800`}><Lock size={10} /> Private information • Only visible to you and captains</span>
          </div>
          <div className="grid gap-x-[17px] gap-y-4 sm:grid-cols-2">
            <Field label="Date of birth" icon={Calendar}>
              <input type="date" value={form.personalInfo.dob} onChange={setInfo('dob')} className={`${inputCls} pl-7`} />
            </Field>
            <div>
              <span className="block text-[10px] text-slate-500 mb-1">Gender</span>
              <div className="grid grid-cols-3">
                {GENDERS.map(([g, Icon]) => (
                  <button key={g} type="button" onClick={() => setForm((f) => ({ ...f, personalInfo: { ...f.personalInfo, gender: g } }))}
                    className={`flex h-[29px] items-center justify-center gap-1.5 border text-[11px] first:rounded-l-md last:rounded-r-md ${form.personalInfo.gender === g ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200'}`}>
                    <Icon size={12} /> {g}
                  </button>
                ))}
              </div>
            </div>
            <Field label="City" icon={MapPin}>
              <input value={form.personalInfo.city} onChange={setInfo('city')} className={`${inputCls} pl-7`} />
            </Field>
            <Field label="Country">
              <input list="countries" value={form.personalInfo.country} onChange={setInfo('country')} className={inputCls} />
              <datalist id="countries">{['India', 'Australia', 'England', 'Pakistan', 'South Africa', 'New Zealand', 'Sri Lanka', 'Bangladesh'].map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
          </div>
        </div>

        <div className={`${cardCls} overflow-visible`}>
          <div className="p-[17px]">
            <h2 className="mb-3.5 flex items-center gap-2 text-[13px] font-semibold"><Swords size={16} className="text-indigo-600" /> Playing Details</h2>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TYPES.map(({ value, label, icon: Icon }) => {
                const on = form.playerType === value;
                return (
                  <button key={value} type="button" onClick={() => setForm((f) => ({ ...f, playerType: value }))}
                    className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-[11px] transition ${on ? 'border-indigo-500 bg-gradient-to-r from-indigo-500 to-violet-500 font-semibold text-white shadow-md' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <Icon size={17} /> {label}
                    {on && <span className="ml-auto grid size-4 place-items-center rounded-full bg-white text-indigo-600"><Check size={11} strokeWidth={3} /></span>}
                  </button>
                );
              })}
            </div>
            <div className="grid gap-x-[17px] gap-y-4 sm:grid-cols-2">
              <Field label="Batting style" icon={Swords}>
                <select value={form.battingStyle} onChange={set('battingStyle')} className={`${inputCls} pl-7`}>
                  <option value="">Select</option><option value="right_hand">Right hand</option><option value="left_hand">Left hand</option>
                </select>
              </Field>
              <Field label="Bowling style" icon={CircleSlash}
                badge={pace && <span className={`${pill} border border-amber-200 bg-amber-50 !py-0 text-amber-800`}>{pace} <Zap size={9} /></span>}>
                <input list="bowling" value={form.bowlingStyle} onChange={set('bowlingStyle')} placeholder="e.g. Right-arm fast" className={`${inputCls} pl-7`} />
                <datalist id="bowling">{BOWLING.map((b) => <option key={b} value={b} />)}</datalist>
              </Field>
              <Field label="Availability"
                badge={form.availability === 'Available' && <span className={`${pill} bg-emerald-50 !py-0 text-emerald-700`}>Ready for selection</span>}>
                <span className={`pointer-events-none absolute left-2.5 top-[11px] size-[7px] rounded-full ${form.availability === 'Available' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                <select value={form.availability} onChange={set('availability')} className={`${inputCls} pl-6`}>
                  {AVAILABILITY.map((a) => <option key={a} value={a}>{a === 'Available' ? 'Available to Play' : a}</option>)}
                </select>
              </Field>
              <label className="flex items-start gap-2 pt-4 text-[11px]">
                <input type="checkbox" className="size-3.5 accent-indigo-600" checked={form.isWicketKeeper} onChange={(e) => setForm((f) => ({ ...f, isWicketKeeper: e.target.checked }))} />
                <span>I can keep wickets<span className="block text-[10px] text-slate-500">Willing to wicketkeep if team requires</span></span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-b-xl border-t border-slate-200 bg-slate-50 px-[17px] py-3.5">
            <p className="text-[10px] text-slate-500">{profile?.updatedAt && `Last saved: ${new Date(profile.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`}</p>
            <div className="relative">
              {saved && <span role="status" className="absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1.5 text-[10px] text-white">Changes saved successfully</span>}
              <button type="submit" disabled={saving || loading} className="flex h-[29px] items-center gap-2 rounded-md bg-indigo-600 px-3 text-[11px] font-medium text-white hover:bg-indigo-500 disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Profile'} <Check size={12} />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}