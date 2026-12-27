import React, { useEffect, useState } from "react";
import {
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  Trophy,
  Users,
  ShieldAlert,
  Gavel,
  CalendarClock,
  ClipboardList,
  Moon,
  RotateCcw,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";

const DEFAULT_PREFS = {
  channels: {
    matchOps: { email: true, push: true, sms: true },
    squadLineups: { email: true, push: true, sms: false },
    entriesAuctions: { email: true, push: true, sms: false },
    officialsGrounds: { email: true, push: true, sms: true },
    disputesDiscipline: { email: true, push: true, sms: false },
    securityAlerts: { email: true, push: true, sms: true },
    leagueBulletins: { email: false, push: false, sms: false },
  },
  digestMode: "realtime", // 'realtime' | 'hourly' | 'daily'
  quietHours: {
    enabled: false,
    start: "22:00",
    end: "07:00",
  },
};

const CATEGORIES = [
  {
    key: "matchOps",
    title: "Match Operations & Live Scoring",
    desc: "Toss times, rain/DLS delays, innings breaks, super overs, and final scorecards.",
    icon: CalendarClock,
  },
  {
    key: "squadLineups",
    title: "Playing XI, Captains & Group Invites",
    desc: "Lineup submissions, captain/VC changes, outside player invites, and join requests.",
    icon: Users,
  },
  {
    key: "entriesAuctions",
    title: "Registrations, Fixtures & Auctions",
    desc: "Team entries, entry fees, bracket draws, retention windows, and draft/auction bids.",
    icon: Gavel,
  },
  {
    key: "officialsGrounds",
    title: "Umpires, Scorers & Ground Allocation",
    desc: "Official assignments, pitch/net bookings, venue shifts, and weather cancellations.",
    icon: Trophy,
  },
  {
    key: "disputesDiscipline",
    title: "Match Reports, Appeals & Discipline",
    desc: "Code-of-conduct notices, DRS/appeal updates, and eligibility verifications.",
    icon: ClipboardList,
  },
  {
    key: "securityAlerts",
    title: "Account & Organizer Security",
    desc: "New device logins, password updates, 2FA changes, and permission edits.",
    icon: ShieldAlert,
  },
  {
    key: "leagueBulletins",
    title: "League Announcements & Format News",
    desc: "Season circulars, playing-condition revisions, and coaching clinics.",
    icon: Mail,
  },
];

function ToggleSwitch({ checked, onChange, disabled = false, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-indigo-600" : "bg-slate-200"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function mergePrefs(initial) {
  if (!initial) return DEFAULT_PREFS;
  return {
    ...DEFAULT_PREFS,
    ...initial,
    channels: {
      ...DEFAULT_PREFS.channels,
      ...(initial.channels || {}),
    },
    quietHours: {
      ...DEFAULT_PREFS.quietHours,
      ...(initial.quietHours || {}),
    },
  };
}

export default function Notifications({ initialSettings = null, onSave }) {
  const [prefs, setPrefs] = useState(() => mergePrefs(initialSettings));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialSettings) setPrefs(mergePrefs(initialSettings));
  }, [initialSettings]);

  const toggleChannel = (categoryKey, channel) => {
    setPrefs((prev) => ({
      ...prev,
      channels: {
        ...prev.channels,
        [categoryKey]: {
          ...prev.channels[categoryKey],
          [channel]: !prev.channels[categoryKey]?.[channel],
        },
      },
    }));
  };

  const setAllForChannel = (channel, value) => {
    setPrefs((prev) => {
      const nextChannels = { ...prev.channels };
      for (const key of Object.keys(nextChannels)) {
        if (key === "securityAlerts" && channel === "email" && !value) continue;
        nextChannels[key] = { ...nextChannels[key], [channel]: value };
      }
      return { ...prev, channels: nextChannels };
    });
    toast.success(`${channel.toUpperCase()} alerts ${value ? "enabled" : "muted"}`);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (onSave) await onSave(prefs);
      toast.success("Notification preferences saved");
    } catch (err) {
      toast.error(err?.message || "Failed to save notifications");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setPrefs(DEFAULT_PREFS);
    toast.success("Reset to default cricket org preferences");
  };

  return (
    <div className="space-y-6">
      {/* Delivery Mode & Quick Channel Controls */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Matchday Dispatch Mode</h3>
            <p className="text-xs text-slate-500">
              Group non-urgent board and registration alerts; live matchday overrides still respect your toggles.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {[
              { id: "realtime", label: "Real-time" },
              { id: "hourly", label: "Hourly digest" },
              { id: "daily", label: "Daily wrap" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, digestMode: opt.id }))}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  prefs.digestMode === opt.id
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs">
          <span className="mr-1 font-medium text-slate-400">Quick channel toggle:</span>
          {[
            { key: "email", label: "Email", icon: Mail },
            { key: "push", label: "Push", icon: Smartphone },
            { key: "sms", label: "SMS", icon: MessageSquare },
          ].map(({ key, label, icon: Icon }) => {
            const allOn = CATEGORIES.every((c) => prefs.channels[c.key]?.[key]);
            return (
              <button
                key={key}
                type="button"
                onClick={() => setAllForChannel(key, !allOn)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <Icon size={13} className="text-indigo-600" />
                {allOn ? `Mute all ${label}` : `Enable all ${label}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category x Channel Matrix */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Bell size={17} className="text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900">Organization Alert Matrix</h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Configure Email, Push, and SMS routing for each cricket operations stream.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 sm:px-6">Operations Stream</th>
                <th className="w-24 px-3 py-3 text-center">
                  <span className="inline-flex items-center gap-1">
                    <Mail size={12} /> Email
                  </span>
                </th>
                <th className="w-24 px-3 py-3 text-center">
                  <span className="inline-flex items-center gap-1">
                    <Smartphone size={12} /> Push
                  </span>
                </th>
                <th className="w-24 px-3 py-3 text-center">
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare size={12} /> SMS
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const row = prefs.channels[cat.key] || {};
                return (
                  <tr key={cat.key} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Icon size={16} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{cat.title}</p>
                          <p className="text-xs text-slate-500">{cat.desc}</p>
                        </div>
                      </div>
                    </td>
                    {(["email", "push", "sms"]).map((ch) => {
                      const locked = cat.key === "securityAlerts" && ch === "email";
                      return (
                        <td key={ch} className="px-3 py-4 text-center">
                          <ToggleSwitch
                            checked={Boolean(row[ch])}
                            disabled={locked}
                            label={`${cat.title} ${ch}`}
                            onChange={() => toggleChannel(cat.key, ch)}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quiet Hours */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Moon size={17} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Off-Hours Quiet Window</h3>
              <p className="text-xs text-slate-500">
                Hold non-urgent SMS and push notices overnight; account security alerts stay active.
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={prefs.quietHours.enabled}
            label="Toggle Off-Hours Quiet Window"
            onChange={(enabled) =>
              setPrefs((p) => ({ ...p, quietHours: { ...p.quietHours, enabled } }))
            }
          />
        </div>

        {prefs.quietHours.enabled && (
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              From
              <input
                type="time"
                value={prefs.quietHours.start}
                onChange={(e) =>
                  setPrefs((p) => ({
                    ...p,
                    quietHours: { ...p.quietHours, start: e.target.value },
                  }))
                }
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              To
              <input
                type="time"
                value={prefs.quietHours.end}
                onChange={(e) =>
                  setPrefs((p) => ({
                    ...p,
                    quietHours: { ...p.quietHours, end: e.target.value },
                  }))
                }
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
              />
            </label>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <RotateCcw size={15} />
          Reset defaults
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save size={15} />
          {saving ? "Saving..." : "Save preferences"}
        </button>
      </div>
    </div>
  );
}