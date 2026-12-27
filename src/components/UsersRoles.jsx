import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  MoreVertical,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

const ROLES = [
  {
    id: "admin",
    label: "Tournament Director",
    short: "Director",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "organizer",
    label: "Match Organizer",
    short: "Organizer",
    badge: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    id: "captain",
    label: "Team Captain",
    short: "Captain",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    id: "scorer",
    label: "Official / Scorer",
    short: "Scorer",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    id: "viewer",
    label: "Viewer",
    short: "Viewer",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
];

const INITIAL_MEMBERS = [
  {
    id: "u-1",
    name: "Naeem Akhter",
    email: "naeem@example.com",
    role: "admin",
    status: "active",
    lastActive: "Online now",
  },
  {
    id: "u-2",
    name: "Rohan Verma",
    email: "rohan.v@example.com",
    role: "organizer",
    status: "active",
    lastActive: "2h ago",
  },
  {
    id: "u-3",
    name: "Arjun Mehta",
    email: "arjun.m@example.com",
    role: "captain",
    status: "active",
    lastActive: "Yesterday",
  },
  {
    id: "u-4",
    name: "Kavita Nair",
    email: "kavita.n@example.com",
    role: "scorer",
    status: "invited",
    lastActive: "Invite sent",
  },
];

const PERMISSIONS = [
  { label: "Create & edit tournaments", admin: true, organizer: true, captain: false, scorer: false, viewer: false },
  { label: "Manage fixtures & grounds", admin: true, organizer: true, captain: false, scorer: false, viewer: false },
  { label: "Submit Playing XI & invites", admin: true, organizer: true, captain: true, scorer: false, viewer: false },
  { label: "Update live scores & reports", admin: true, organizer: true, captain: false, scorer: true, viewer: false },
  { label: "Manage users, roles & settings", admin: true, organizer: false, captain: false, scorer: false, viewer: false },
];

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

export default function UsersRoles({
  initialMembers = INITIAL_MEMBERS,
  onInviteMember,
  onChangeRole,
  onToggleStatus,
  onRemoveMember,
}) {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("organizer");
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);

  const roleMap = useMemo(
    () => Object.fromEntries(ROLES.map((r) => [r.id, r])),
    []
  );

  const stats = useMemo(
    () => ({
      total: members.length,
      active: members.filter((m) => m.status === "active").length,
      invited: members.filter((m) => m.status === "invited").length,
      admins: members.filter((m) => m.role === "admin").length,
    }),
    [members]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const roleOk = roleFilter === "all" || m.role === roleFilter;
      const queryOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q);
      return roleOk && queryOk;
    });
  }, [members, search, roleFilter]);

  const handleInvite = async (e) => {
    e.preventDefault();
    const email = inviteEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return toast.error("Enter a valid email address");
    }

    const member = {
      id: `u-${Date.now()}`,
      name: inviteName.trim() || email.split("@")[0],
      email,
      role: inviteRole,
      status: "invited",
      lastActive: "Invite sent",
    };

    try {
      if (onInviteMember) await onInviteMember(member);
      setMembers((prev) => [member, ...prev]);
      toast.success(`Invitation sent to ${email}`);
      setInviteName("");
      setInviteEmail("");
      setInviteRole("organizer");
      setInviteOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to send invitation");
    }
  };

  const handleRoleChange = async (id, nextRole) => {
    try {
      if (onChangeRole) await onChangeRole(id, nextRole);
      setMembers((prev) =>
        prev.map((m) => (m.id === id ? { ...m, role: nextRole } : m))
      );
      toast.success("Role updated");
    } catch (err) {
      toast.error(err?.message || "Failed to update role");
    }
  };

  const handleToggleStatus = async (member) => {
    const nextStatus = member.status === "suspended" ? "active" : "suspended";
    try {
      if (onToggleStatus) await onToggleStatus(member.id, nextStatus);
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m))
      );
      toast.success(nextStatus === "active" ? "Access restored" : "Access suspended");
    } catch (err) {
      toast.error(err?.message || "Failed to update status");
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleRemove = async (member) => {
    try {
      if (onRemoveMember) await onRemoveMember(member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      toast.success(`Removed ${member.name}`);
    } catch (err) {
      toast.error(err?.message || "Failed to remove member");
    } finally {
      setOpenMenuId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Members", value: stats.total },
          { label: "Active", value: stats.active },
          { label: "Pending Invites", value: stats.invited },
          { label: "Directors", value: stats.admins },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-400">{item.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Directory */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Organization Users</h3>
            <p className="text-xs text-slate-500">
              Manage staff, captains, scorers, and role permissions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInviteOpen((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <UserPlus size={14} />
            Invite User
          </button>
        </div>

        {inviteOpen && (
          <form
            onSubmit={handleInvite}
            className="grid grid-cols-1 gap-3 border-b border-indigo-100 bg-indigo-50/40 p-5 sm:grid-cols-[1fr_1.2fr_180px_auto] sm:px-6"
          >
            <input
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Name (optional)"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400"
            />
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="user@club.org"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-indigo-400"
            >
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Mail size={13} />
                Send
              </button>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                aria-label="Close invite form"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              >
                <X size={15} />
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap gap-1.5">
            {[{ id: "all", label: "All" }, ...ROLES].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleFilter(r.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  roleFilter === r.id
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-700 outline-none focus:border-indigo-400 focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 sm:px-6">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Activity</th>
                <th className="px-5 py-3 text-right sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
                const roleMeta = roleMap[m.role] || ROLES[4];
                const isLastDirector = m.role === "admin" && stats.admins === 1;
                return (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white">
                          {initials(m.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">{m.name}</p>
                          <p className="truncate text-xs text-slate-400">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={m.role}
                        disabled={isLastDirector}
                        onChange={(e) => handleRoleChange(m.id, e.target.value)}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-70 ${roleMeta.badge}`}
                      >
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id} className="bg-white text-slate-800">
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      {m.status === "active" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 size={12} /> Active
                        </span>
                      ) : m.status === "invited" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          <Clock size={12} /> Invited
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          <Lock size={12} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{m.lastActive}</td>
                    <td className="relative px-5 py-3.5 text-right sm:px-6">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId((id) => (id === m.id ? null : m.id))}
                        aria-label={`Actions for ${m.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <MoreVertical size={15} />
                      </button>
                      {openMenuId === m.id && (
                        <div className="absolute right-6 z-20 mt-1 w-40 rounded-xl border border-slate-200 bg-white py-1 text-left text-xs shadow-lg">
                          {m.status === "invited" && (
                            <button
                              type="button"
                              onClick={() => {
                                toast.success(`Resent invite to ${m.email}`);
                                setOpenMenuId(null);
                              }}
                              className="block w-full px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Resend invite
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isLastDirector}
                            onClick={() => handleToggleStatus(m)}
                            className="block w-full px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                          >
                            {m.status === "suspended" ? "Reactivate" : "Suspend access"}
                          </button>
                          <button
                            type="button"
                            disabled={isLastDirector}
                            onClick={() => handleRemove(m)}
                            className="block w-full px-3.5 py-2 font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                          >
                            Remove user
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                    <Users size={20} className="mx-auto mb-2 text-slate-300" />
                    No users match your search or role filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permissions Matrix */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4 sm:px-6">
          <ShieldCheck size={17} className="text-indigo-600" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">Role Permissions</h3>
            <p className="text-xs text-slate-500">
              Quick reference of capabilities per organization role.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 font-bold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 sm:px-6">Capability</th>
                {ROLES.map((r) => (
                  <th key={r.id} className="px-3 py-3 text-center">
                    {r.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSIONS.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3 font-medium text-slate-700 sm:px-6">{row.label}</td>
                  {ROLES.map((r) => (
                    <td key={r.id} className="px-3 py-3 text-center">
                      {row[r.id] ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          ✓
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}