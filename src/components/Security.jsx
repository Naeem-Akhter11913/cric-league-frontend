import React, { useMemo, useState } from "react";
import {
  Shield,
  KeyRound,
  Smartphone,
  Laptop,
  Globe,
  BellRing,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

const INITIAL_SESSIONS = [
  {
    id: "sess-1",
    device: "Chrome on Windows",
    location: "Noida, India",
    ip: "103.21.244.18",
    lastActive: "Active now",
    current: true,
  },
  {
    id: "sess-2",
    device: "Safari on iPhone",
    location: "Delhi, India",
    ip: "49.36.112.94",
    lastActive: "2 hours ago",
    current: false,
  },
  {
    id: "sess-3",
    device: "Edge on macOS",
    location: "Bengaluru, India",
    ip: "157.48.92.10",
    lastActive: "3 days ago",
    current: false,
  },
];

const INITIAL_BACKUP_CODES = [
  "4829-1044",
  "7391-5520",
  "1904-8832",
  "6612-3098",
  "9054-7126",
  "3187-6405",
];

function getPasswordStrength(pw = "") {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (!pw) return { score: 0, label: "", bar: "bg-slate-200", width: "w-0" };
  if (score <= 2) return { score, label: "Weak", bar: "bg-rose-500", width: "w-1/4" };
  if (score === 3) return { score, label: "Fair", bar: "bg-amber-500", width: "w-2/4" };
  if (score === 4) return { score, label: "Good", bar: "bg-sky-500", width: "w-3/4" };
  return { score, label: "Strong", bar: "bg-emerald-500", width: "w-full" };
}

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

export default function Security({
  onChangePassword,
  onToggle2FA,
  onRevokeSession,
  onRevokeAllSessions,
}) {
  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // 2FA & alerts
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [backupCodes, setBackupCodes] = useState(INITIAL_BACKUP_CODES);
  const [copiedCodes, setCopiedCodes] = useState(false);

  const [loginAlerts, setLoginAlerts] = useState(true);
  const [newDeviceApproval, setNewDeviceApproval] = useState(false);

  // Sessions
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [revokingId, setRevokingId] = useState(null);

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword) return toast.error("Enter your current password");
    if (newPassword.length < 8) return toast.error("New password must be at least 8 characters");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match");
    if (currentPassword === newPassword) {
      return toast.error("New password must be different from current password");
    }

    setSavingPassword(true);
    try {
      if (onChangePassword) {
        await onChangePassword({ currentPassword, newPassword });
      }
      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err?.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleToggle2FA = async (next) => {
    setTwoFAEnabled(next);
    if (next) setShowBackupCodes(true);
    try {
      if (onToggle2FA) await onToggle2FA(next);
      toast.success(next ? "Two-factor authentication enabled" : "Two-factor authentication disabled");
    } catch (err) {
      setTwoFAEnabled(!next);
      toast.error(err?.message || "Could not update 2FA");
    }
  };

  const handleCopyBackupCodes = async () => {
    try {
      await navigator.clipboard.writeText(backupCodes.join("\n"));
      setCopiedCodes(true);
      toast.success("Backup codes copied");
      setTimeout(() => setCopiedCodes(false), 2000);
    } catch {
      toast.error("Could not copy codes");
    }
  };

  const handleRegenerateCodes = () => {
    const fresh = Array.from({ length: 6 }, () => {
      const a = Math.floor(1000 + Math.random() * 9000);
      const b = Math.floor(1000 + Math.random() * 9000);
      return `${a}-${b}`;
    });
    setBackupCodes(fresh);
    toast.success("Generated new backup codes");
  };

  const handleRevoke = async (sessionId) => {
    setRevokingId(sessionId);
    try {
      if (onRevokeSession) await onRevokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      toast.success("Session signed out");
    } catch (err) {
      toast.error(err?.message || "Failed to revoke session");
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeOthers = async () => {
    setRevokingId("all");
    try {
      if (onRevokeAllSessions) await onRevokeAllSessions();
      setSessions((prev) => prev.filter((s) => s.current));
      toast.success("Signed out of all other devices");
    } catch (err) {
      toast.error(err?.message || "Failed to sign out other devices");
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              twoFAEnabled ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
            }`}
          >
            {twoFAEnabled ? <CheckCircle2 size={20} /> : <Shield size={20} />}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {twoFAEnabled ? "Account protection is strong" : "Recommended: Enable 2FA"}
            </p>
            <p className="text-xs text-slate-500">
              {twoFAEnabled
                ? "Two-factor authentication and session monitoring are active."
                : "Add an authenticator app or backup codes to protect organizer access."}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            twoFAEnabled
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {twoFAEnabled ? "2FA Active" : "2FA Off"}
        </span>
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <KeyRound size={18} className="text-indigo-600" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">Change Password</h3>
              <p className="text-xs text-slate-500">
                Use at least 8 characters with letters, numbers, and symbols.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPasswords ? "Hide" : "Show"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Current Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              New Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 chars"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Confirm New Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {newPassword && (
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full transition-all ${strength.bar} ${strength.width}`} />
            </div>
            <span className="text-xs font-semibold text-slate-600">{strength.label}</span>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>

      {/* Two-Factor Authentication & Alerts */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Smartphone size={18} className="text-indigo-600" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Two-Factor Authentication & Alerts
            </h3>
            <p className="text-xs text-slate-500">
              Control verification prompts and sign-in notifications.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-slate-800">Authenticator App (2FA)</p>
              <p className="text-xs text-slate-500">
                Require a 6-digit code from your authenticator app when signing in.
              </p>
            </div>
            <ToggleSwitch
              checked={twoFAEnabled}
              onChange={handleToggle2FA}
              label="Toggle Two-Factor Authentication"
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div className="flex items-start gap-2.5">
              <BellRing size={16} className="mt-0.5 text-slate-400" />
              <div>
                <p className="text-sm font-semibold text-slate-800">New Sign-in Alerts</p>
                <p className="text-xs text-slate-500">
                  Notify me by email whenever my account logs in from a new browser.
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={loginAlerts}
              onChange={(v) => {
                setLoginAlerts(v);
                toast.success(v ? "Sign-in alerts enabled" : "Sign-in alerts paused");
              }}
              label="Toggle Sign-in Alerts"
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={16} className="mt-0.5 text-slate-400" />
              <div>
                <p className="text-sm font-semibold text-slate-800">Strict Device Approval</p>
                <p className="text-xs text-slate-500">
                  Block unrecognized devices until confirmed from an existing session.
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={newDeviceApproval}
              onChange={(v) => {
                setNewDeviceApproval(v);
                toast.success(v ? "Strict device approval enabled" : "Strict device approval off");
              }}
              label="Toggle Strict Device Approval"
            />
          </div>
        </div>

        {twoFAEnabled && (
          <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Recovery Backup Codes
                </p>
                <p className="text-xs text-slate-600">
                  Store these one-time codes somewhere safe in case you lose your phone.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBackupCodes((v) => !v)}
                  className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  {showBackupCodes ? "Hide codes" : "Show codes"}
                </button>
                <button
                  type="button"
                  onClick={handleCopyBackupCodes}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  {copiedCodes ? <Check size={13} /> : <Copy size={13} />}
                  {copiedCodes ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={handleRegenerateCodes}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  <RefreshCw size={13} />
                  Regenerate
                </button>
              </div>
            </div>

            {showBackupCodes && (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {backupCodes.map((code) => (
                  <code
                    key={code}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-center text-xs font-semibold text-slate-800"
                  >
                    {code}
                  </code>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Sessions */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Laptop size={18} className="text-indigo-600" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">Active Sessions</h3>
              <p className="text-xs text-slate-500">
                Devices currently signed in to your organizer account.
              </p>
            </div>
          </div>
          {sessions.some((s) => !s.current) && (
            <button
              type="button"
              disabled={revokingId === "all"}
              onClick={handleRevokeOthers}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
            >
              <LogOut size={14} />
              {revokingId === "all" ? "Signing out..." : "Sign out other devices"}
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Globe size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-800">{s.device}</p>
                    {s.current && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        This device
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {s.location} · {s.ip} · {s.lastActive}
                  </p>
                </div>
              </div>

              {!s.current && (
                <button
                  type="button"
                  disabled={revokingId === s.id}
                  onClick={() => handleRevoke(s.id)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  {revokingId === s.id ? "Revoking..." : "Revoke"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}