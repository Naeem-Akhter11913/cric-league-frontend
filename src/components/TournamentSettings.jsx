import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Plus,
  Save,
  Search,
  Shield,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const DEFAULT_RULES = {
  tournamentName: "Premier League 2026",
  format: "T20",
  oversPerInnings: 20,
  powerplayOvers: 6,
  squadMin: 11,
  squadMax: 16,
  pointsWin: 2,
  pointsTie: 1,
  pointsNoResult: 1,
  tieBreaker: "NRR",
  dlsEnabled: true,
  drsEnabled: false,
  clauses: [
    {
      id: "rule-1",
      title: "Playing XI Submission",
      body: "Captains must lock their Playing XI and Captain/Vice-Captain at least 30 minutes before toss.",
    },
    {
      id: "rule-2",
      title: "Slow Over-Rate Penalty",
      body: "Teams failing to bowl their quota in time face fielding circle restrictions in the final overs.",
    },
    {
      id: "rule-3",
      title: "Eligibility & Substitutes",
      body: "Registered players must have verified profiles; replacement requests require organizer approval.",
    },
  ],
};

const INITIAL_TEAMS = [
  {
    id: "t-1",
    name: "Noida Strikers",
    captain: "Arjun Mehta",
    city: "Noida",
    squadSize: 15,
    status: "approved",
    registeredAt: "2026-12-02",
  },
  {
    id: "t-2",
    name: "Delhi Royals",
    captain: "Kabir Sharma",
    city: "New Delhi",
    squadSize: 14,
    status: "approved",
    registeredAt: "2026-12-05",
  },
  {
    id: "t-3",
    name: "Yamuna Warriors",
    captain: "Devansh Rao",
    city: "Greater Noida",
    squadSize: 12,
    status: "pending",
    registeredAt: "2026-12-18",
  },
];

const INITIAL_PLAYERS = [
  {
    id: "p-1",
    name: "Arjun Mehta",
    team: "Noida Strikers",
    role: "All-rounder",
    style: "RHB · Right-arm fast-medium",
    status: "approved",
  },
  {
    id: "p-2",
    name: "Rohan Verma",
    team: "Delhi Royals",
    role: "Batter",
    style: "LHB · Off-spin",
    status: "approved",
  },
  {
    id: "p-3",
    name: "Siddharth Joshi",
    team: "Yamuna Warriors",
    role: "Wicket-keeper",
    style: "RHB",
    status: "pending",
  },
  {
    id: "p-4",
    name: "Imran Khan",
    team: "Noida Strikers",
    role: "Bowler",
    style: "RHB · Leg-spin",
    status: "approved",
  },
];

const STATUS_BADGE = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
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

export default function TournamentSettings({
  initialRules = null,
  teams: teamsProp = null,
  players: playersProp = null,
  onSaveRules,
  onUpdateParticipantStatus,
}) {
  const [section, setSection] = useState("rules"); // "rules" | "participants"
  const [participantTab, setParticipantTab] = useState("teams"); // "teams" | "players"

  const [rules, setRules] = useState(() => ({
    ...DEFAULT_RULES,
    ...(initialRules || {}),
    clauses: initialRules?.clauses?.length ? initialRules.clauses : DEFAULT_RULES.clauses,
  }));
  const [savingRules, setSavingRules] = useState(false);

  const [newClauseTitle, setNewClauseTitle] = useState("");
  const [newClauseBody, setNewClauseBody] = useState("");

  const [teams, setTeams] = useState(teamsProp || INITIAL_TEAMS);
  const [players, setPlayers] = useState(playersProp || INITIAL_PLAYERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (teamsProp) setTeams(teamsProp);
  }, [teamsProp]);

  useEffect(() => {
    if (playersProp) setPlayers(playersProp);
  }, [playersProp]);

  const handleFormatChange = (nextFormat) => {
    const presets = {
      T10: { oversPerInnings: 10, powerplayOvers: 3 },
      T20: { oversPerInnings: 20, powerplayOvers: 6 },
      ODI: { oversPerInnings: 50, powerplayOvers: 10 },
      Test: { oversPerInnings: 90, powerplayOvers: 0 },
    };
    const preset = presets[nextFormat] || presets.T20;
    setRules((prev) => ({ ...prev, format: nextFormat, ...preset }));
  };

  const addClause = () => {
    const title = newClauseTitle.trim();
    const body = newClauseBody.trim();
    if (!title || !body) {
      return toast.error("Enter both a rule title and description");
    }
    setRules((prev) => ({
      ...prev,
      clauses: [...prev.clauses, { id: `rule-${Date.now()}`, title, body }],
    }));
    setNewClauseTitle("");
    setNewClauseBody("");
    toast.success("Rule clause added");
  };

  const removeClause = (id) => {
    setRules((prev) => ({
      ...prev,
      clauses: prev.clauses.filter((c) => c.id !== id),
    }));
  };

  const handleSaveRules = async (e) => {
    e.preventDefault();
    if (!rules.tournamentName.trim()) {
      return toast.error("Tournament name is required");
    }
    setSavingRules(true);
    try {
      if (onSaveRules) await onSaveRules(rules);
      toast.success("Tournament rules & regulations saved");
    } catch (err) {
      toast.error(err?.message || "Failed to save rules");
    } finally {
      setSavingRules(false);
    }
  };

  const setParticipantStatus = async (kind, id, nextStatus) => {
    try {
      if (onUpdateParticipantStatus) {
        await onUpdateParticipantStatus({ kind, id, status: nextStatus });
      }
      if (kind === "team") {
        setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)));
      } else {
        setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p)));
      }
      toast.success(`Participant marked as ${nextStatus}`);
    } catch (err) {
      toast.error(err?.message || "Failed to update status");
    }
  };

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teams.filter((t) => {
      const statusOk = statusFilter === "all" || t.status === statusFilter;
      const queryOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.captain.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [teams, search, statusFilter]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      const statusOk = statusFilter === "all" || p.status === statusFilter;
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.team.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [players, search, statusFilter]);

  const exportParticipantsCsv = () => {
    const isTeams = participantTab === "teams";
    const rows = isTeams
      ? [
          ["Team", "Captain", "City", "Squad Size", "Status", "Registered"],
          ...filteredTeams.map((t) => [
            t.name,
            t.captain,
            t.city,
            t.squadSize,
            t.status,
            t.registeredAt,
          ]),
        ]
      : [
          ["Player", "Team", "Role", "Style", "Status"],
          ...filteredPlayers.map((p) => [p.name, p.team, p.role, p.style, p.status]),
        ];

    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tournament-${participantTab}-participants.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${participantTab} CSV`);
  };

  return (
    <div className="space-y-6">
      {/* Top KPI + Mode Switcher */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Trophy size={16} />
            </span>
            <div>
              <p className="text-slate-400">Rules Clauses</p>
              <p className="font-bold text-slate-900">{rules.clauses.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Users size={16} />
            </span>
            <div>
              <p className="text-slate-400">Teams</p>
              <p className="font-bold text-slate-900">{teams.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <UserCheck size={16} />
            </span>
            <div>
              <p className="text-slate-400">Players</p>
              <p className="font-bold text-slate-900">{players.length}</p>
            </div>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setSection("rules")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              section === "rules"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BookOpen size={14} />
            Rules & Regulations
          </button>
          <button
            type="button"
            onClick={() => setSection("participants")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              section === "participants"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users size={14} />
            Participants ({teams.length + players.length})
          </button>
        </div>
      </div>

      {section === "rules" ? (
        <form onSubmit={handleSaveRules} className="space-y-6">
          {/* Format, Squad & Points */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="mb-4 text-base font-semibold text-slate-900">
              Match Format & Points Rules
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Tournament Name
                </label>
                <input
                  value={rules.tournamentName}
                  onChange={(e) => setRules((r) => ({ ...r, tournamentName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Format</label>
                <select
                  value={rules.format}
                  onChange={(e) => handleFormatChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                >
                  {["T10", "T20", "ODI", "Test"].map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Tie-breaker
                </label>
                <select
                  value={rules.tieBreaker}
                  onChange={(e) => setRules((r) => ({ ...r, tieBreaker: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                >
                  <option value="NRR">Net Run Rate (NRR)</option>
                  <option value="SUPER_OVER">Super Over Wins</option>
                  <option value="HEAD_TO_HEAD">Head-to-Head</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Overs / Innings
                </label>
                <input
                  type="number"
                  min={1}
                  value={rules.oversPerInnings}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, oversPerInnings: Number(e.target.value) || 0 }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Powerplay Overs
                </label>
                <input
                  type="number"
                  min={0}
                  value={rules.powerplayOvers}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, powerplayOvers: Number(e.target.value) || 0 }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Squad Size (Min / Max)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={11}
                    value={rules.squadMin}
                    onChange={(e) =>
                      setRules((r) => ({ ...r, squadMin: Number(e.target.value) || 11 }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                  />
                  <input
                    type="number"
                    min={11}
                    value={rules.squadMax}
                    onChange={(e) =>
                      setRules((r) => ({ ...r, squadMax: Number(e.target.value) || 16 }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Points (W / T / NR)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="number"
                    value={rules.pointsWin}
                    onChange={(e) =>
                      setRules((r) => ({ ...r, pointsWin: Number(e.target.value) || 0 }))
                    }
                    aria-label="Points for win"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2 py-2 text-center text-sm text-slate-800"
                  />
                  <input
                    type="number"
                    value={rules.pointsTie}
                    onChange={(e) =>
                      setRules((r) => ({ ...r, pointsTie: Number(e.target.value) || 0 }))
                    }
                    aria-label="Points for tie"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2 py-2 text-center text-sm text-slate-800"
                  />
                  <input
                    type="number"
                    value={rules.pointsNoResult}
                    onChange={(e) =>
                      setRules((r) => ({ ...r, pointsNoResult: Number(e.target.value) || 0 }))
                    }
                    aria-label="Points for no result"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2 py-2 text-center text-sm text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-6 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3">
                <ToggleSwitch
                  checked={rules.dlsEnabled}
                  label="Toggle DLS Method"
                  onChange={(v) => setRules((r) => ({ ...r, dlsEnabled: v }))}
                />
                <span className="text-xs font-semibold text-slate-700">DLS Rain Method</span>
              </div>
              <div className="flex items-center gap-3">
                <ToggleSwitch
                  checked={rules.drsEnabled}
                  label="Toggle DRS Reviews"
                  onChange={(v) => setRules((r) => ({ ...r, drsEnabled: v }))}
                />
                <span className="text-xs font-semibold text-slate-700">DRS Reviews Enabled</span>
              </div>
            </div>
          </div>

          {/* Written Clauses */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <FileText size={17} className="text-indigo-600" />
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Official Rules & Regulations Clauses
                </h3>
                <p className="text-xs text-slate-500">
                  Add, edit, or remove clauses shown to participating teams and players.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {rules.clauses.map((clause, idx) => (
                <div
                  key={clause.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Clause {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeClause(clause.id)}
                      aria-label={`Remove ${clause.title}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input
                    value={clause.title}
                    onChange={(e) =>
                      setRules((r) => ({
                        ...r,
                        clauses: r.clauses.map((c) =>
                          c.id === clause.id ? { ...c, title: e.target.value } : c
                        ),
                      }))
                    }
                    className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none focus:border-indigo-400"
                  />
                  <textarea
                    rows={2}
                    value={clause.body}
                    onChange={(e) =>
                      setRules((r) => ({
                        ...r,
                        clauses: r.clauses.map((c) =>
                          c.id === clause.id ? { ...c, body: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-indigo-400"
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 sm:grid-cols-[1fr_2fr_auto]">
              <input
                value={newClauseTitle}
                onChange={(e) => setNewClauseTitle(e.target.value)}
                placeholder="New rule title..."
                className="h-10 rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm outline-none focus:border-indigo-400 focus:bg-white"
              />
              <input
                value={newClauseBody}
                onChange={(e) => setNewClauseBody(e.target.value)}
                placeholder="Regulation details..."
                className="h-10 rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm outline-none focus:border-indigo-400 focus:bg-white"
              />
              <button
                type="button"
                onClick={addClause}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Plus size={14} />
                Add Rule
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingRules}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save size={15} />
              {savingRules ? "Saving..." : "Save Rules & Regulations"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setParticipantTab("teams")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  participantTab === "teams"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <Shield size={13} />
                Teams ({teams.length})
              </button>
              <button
                type="button"
                onClick={() => setParticipantTab("players")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  participantTab === "players"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <Users size={13} />
                Players ({players.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search participants..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs outline-none focus:border-indigo-400 focus:bg-white"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
              <button
                type="button"
                onClick={exportParticipantsCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download size={13} />
                CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {participantTab === "teams" ? (
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3 sm:px-6">Team</th>
                    <th className="px-4 py-3">Captain</th>
                    <th className="px-4 py-3">Squad</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right sm:px-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTeams.map((t) => {
                    const badge = STATUS_BADGE[t.status] || STATUS_BADGE.pending;
                    const Icon = badge.icon;
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5 sm:px-6">
                          <p className="font-semibold text-slate-900">{t.name}</p>
                          <p className="text-xs text-slate-400">{t.city}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{t.captain}</td>
                        <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                          {t.squadSize} players
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                          >
                            <Icon size={12} />
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right sm:px-6">
                          <div className="inline-flex gap-1.5">
                            {t.status !== "approved" && (
                              <button
                                type="button"
                                onClick={() => setParticipantStatus("team", t.id, "approved")}
                                className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                              >
                                Approve
                              </button>
                            )}
                            {t.status !== "rejected" && (
                              <button
                                type="button"
                                onClick={() => setParticipantStatus("team", t.id, "rejected")}
                                className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!filteredTeams.length && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                        No participating teams match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3 sm:px-6">Player</th>
                    <th className="px-4 py-3">Team</th>
                    <th className="px-4 py-3">Role & Style</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right sm:px-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPlayers.map((p) => {
                    const badge = STATUS_BADGE[p.status] || STATUS_BADGE.pending;
                    const Icon = badge.icon;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 sm:px-6">
                          {p.name}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{p.team}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {p.role} · {p.style}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                          >
                            <Icon size={12} />
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right sm:px-6">
                          <div className="inline-flex gap-1.5">
                            {p.status !== "approved" && (
                              <button
                                type="button"
                                onClick={() => setParticipantStatus("player", p.id, "approved")}
                                className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                              >
                                Approve
                              </button>
                            )}
                            {p.status !== "rejected" && (
                              <button
                                type="button"
                                onClick={() => setParticipantStatus("player", p.id, "rejected")}
                                className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!filteredPlayers.length && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                        No participating players match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}