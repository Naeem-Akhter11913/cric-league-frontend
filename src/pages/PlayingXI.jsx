import React, { useEffect, useMemo, useState } from "react";
import {
  Trash2, Info, Search, X, Plus, Check, GripVertical,
  Award, Repeat, CircleDot, Hand, Users, Save, ChevronDown,
  Crown, ShieldCheck, Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchPlayingXI, savePlayingXI } from "../store/action/playingXI.action";
import { clearPlayingXI } from "../store/Slice/playingXISlice";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ROLE_META = {
  batter: { label: "Batters", short: "BATTERS", icon: Award, color: "emerald" },
  allrounder: { label: "All Rounders", short: "ALL ROUNDERS", icon: Repeat, color: "violet" },
  bowler: { label: "Bowlers", short: "BOWLERS", icon: CircleDot, color: "sky" },
  keeper: { label: "Wicket Keepers", short: "WICKET KEEPER", icon: Hand, color: "amber" },
  substitute: { label: "Substitute", short: "SUBSTITUTES", icon: Users, color: "rose" },
};

const COLOR_CLASSES = {
  emerald: {
    text: "text-emerald-600", chipText: "text-emerald-700", chipBg: "bg-emerald-50",
    border: "border-emerald-200/70", ring: "ring-emerald-200",
    tabActive: "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm", dot: "bg-emerald-500",
  },
  violet: {
    text: "text-violet-600", chipText: "text-violet-700", chipBg: "bg-violet-50",
    border: "border-violet-200/70", ring: "ring-violet-200",
    tabActive: "border-violet-500 bg-violet-50 text-violet-700 shadow-sm", dot: "bg-violet-500",
  },
  sky: {
    text: "text-sky-600", chipText: "text-sky-700", chipBg: "bg-sky-50",
    border: "border-sky-200/70", ring: "ring-sky-200",
    tabActive: "border-sky-500 bg-sky-50 text-sky-700 shadow-sm", dot: "bg-sky-500",
  },
  amber: {
    text: "text-amber-600", chipText: "text-amber-700", chipBg: "bg-amber-50",
    border: "border-amber-200/70", ring: "ring-amber-200",
    tabActive: "border-amber-500 bg-amber-50 text-amber-700 shadow-sm", dot: "bg-amber-500",
  },
  rose: {
    text: "text-rose-600", chipText: "text-rose-700", chipBg: "bg-rose-50",
    border: "border-rose-200/70", ring: "ring-rose-200",
    tabActive: "border-rose-500 bg-rose-50 text-rose-700 shadow-sm", dot: "bg-rose-500",
  },
};

const FORMATS = ["T20", "T10", "ODI", "Test"];
const SECTION_ORDER = ["batter", "allrounder", "bowler", "keeper", "substitute"];
const FILTER_ORDER = ["batter", "allrounder", "bowler", "keeper"];
const XI_TARGET = 11;
const MAX_SUBS = 4;
const EMPTY = [];

const idOf = (v) => String(v && typeof v === "object" ? v._id : v ?? "");

const toCategory = (playerType = "") => {
  const t = playerType.toLowerCase();
  if (t === "batter") return "batter";
  if (t === "bowler") return "bowler";
  if (t.includes("keeper")) return "keeper";
  return "allrounder";
};

// const toRosterPlayer = (p) => ({
//   id: p._id,
//   name: p.userId?.name || "Unknown",
//   hand: p.battingStyle || "",
//   roleDetail: p.bowlingStyle || "",
//   category: toCategory(p.playerType),
// });

const toRosterPlayer = (p) => {
  const rawId = idOf(p);
  const user = p?.userId && typeof p.userId === "object" ? p.userId : {};
  return {
    id: rawId,
    name: user.name || p?.name || "Unknown",
    hand: p?.battingStyle || "",
    roleDetail: p?.bowlingStyle || "",
    category: toCategory(p?.playerType),
  };
};

// ---------------------------------------------------------------------------
// Small components
// ---------------------------------------------------------------------------

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Avatar({ name, size = "md" }) {
  const sizes = { sm: "h-9 w-9 text-xs", md: "h-11 w-11 text-sm" };
  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 font-semibold text-white ring-2 ring-white shadow-sm`}
    >
      {initials(name)}
    </div>
  );
}

function RoleFilterCard({ roleKey, count, active, onClick }) {
  const meta = ROLE_META[roleKey];
  const colors = COLOR_CLASSES[meta.color];
  const Icon = meta.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-w-[84px] flex-1 rounded-xl border px-3 py-2 text-left transition ${
        active
          ? colors.tabActive
          : "border-slate-200/90 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
      }`}
    >
      <div className={`flex items-center gap-1.5 text-[11px] font-semibold ${active ? "" : colors.text}`}>
        <Icon className="h-3.5 w-3.5" />
        <span className="truncate">{meta.label}</span>
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-base font-bold leading-none text-slate-900 tabular-nums">{count}</span>
        <span className="text-[10px] text-slate-400">{count === 1 ? "Player" : "Players"}</span>
      </div>
    </button>
  );
}

function HeaderSelect({ label, value, onChange, tone, disabled = false, children }) {
  const tones = {
    indigo: "border-indigo-200 bg-indigo-50/90 text-indigo-950",
    emerald: "border-emerald-200 bg-emerald-50/90 text-emerald-950",
  };
  return (
    <label
      className={`relative flex items-center gap-2 rounded-xl border px-3.5 py-2 shadow-sm transition ${tones[tone]} ${
        disabled ? "opacity-60" : "hover:brightness-[0.99]"
      }`}
    >
      <span className="text-xs font-medium text-slate-500">{label}:</span>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="cursor-pointer appearance-none bg-transparent pr-5 text-sm font-semibold text-slate-800 focus:outline-none disabled:cursor-not-allowed"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400" />
    </label>
  );
}

function RosterRow({ player, status, xiFull, subsFull, onAddXI, onAddSub }) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-slate-50">
      <Avatar name={player.name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">{player.name}</p>
        <p className="truncate text-xs text-slate-400">
          {[player.hand, player.roleDetail].filter(Boolean).join(" · ") || "—"}
        </p>
      </div>
      {status ? (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            status === "xi"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          {status === "xi" ? "XI" : "Sub"}
        </span>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAddXI(player.id)}
            disabled={xiFull}
            title={xiFull ? "Playing XI is full" : "Add to Playing XI"}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onAddSub(player.id)}
            disabled={subsFull}
            title={subsFull ? "Substitutes full" : "Add as substitute"}
            className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sub
          </button>
        </div>
      )}
    </div>
  );
}

function XICard({ player, badge, onRemove, onDragStart, onDragOver, onDrop, onDragEnd, isDragging }) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`group flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 shadow-sm transition ${
        isDragging
          ? "scale-[0.98] border-indigo-300 opacity-50"
          : badge === "C"
            ? "border-amber-300/90 hover:shadow-md"
            : badge === "VC"
              ? "border-sky-300/90 hover:shadow-md"
              : "border-slate-200/90 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <span
        title="Drag to reorder"
        className="cursor-grab text-slate-300 transition group-hover:text-slate-500 active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </span>
      <Avatar name={player.name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">{player.name}</p>
        <p className="truncate text-xs font-medium text-slate-500">
          {[player.hand, player.roleDetail].filter(Boolean).join(" · ") || "—"}
        </p>
      </div>
      {badge && (
        <span
          className={`flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white shadow-sm ${
            badge === "C" ? "bg-amber-500" : "bg-sky-500"
          }`}
        >
          {badge}
        </span>
      )}
      <button
        type="button"
        onClick={() => onRemove(player.id)}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
        title="Remove"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function XISection({ roleKey, players, captainId, viceCaptainId, onRemove, onReorder }) {
  const meta = ROLE_META[roleKey];
  const colors = COLOR_CLASSES[meta.color];
  const Icon = meta.icon;
  const [dragIndex, setDragIndex] = useState(null);

  if (players.length === 0) return null;

  return (
    <section className={`rounded-2xl border ${colors.border} ${colors.chipBg}/50 p-4 sm:p-5`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${colors.dot}`} />
          <Icon className={`h-4 w-4 ${colors.text}`} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${colors.chipText}`}>
            {meta.short}
          </h3>
        </div>
        <span className={`rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold ${colors.chipText} shadow-sm`}>
          {players.length}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {players.map((p, idx) => (
          <XICard
            key={p.id}
            player={p}
            badge={p.id === captainId ? "C" : p.id === viceCaptainId ? "VC" : null}
            onRemove={onRemove}
            isDragging={dragIndex === idx}
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex === null || dragIndex === idx) return;
              onReorder(roleKey, dragIndex, idx);
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
          />
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function PlayingXI({
  initialTeamId = "",
  initialFormat = "T20",
  isEdit = false,
  initialXI = null,
  onSaved,
  onTeamChange = null,
  teams: teamsProp = null,
}) {
  const dispatch = useAppDispatch();
  const storeTeams = useAppSelector((s) => s.team?.list ?? s.teams?.list) || EMPTY;
  const teams = teamsProp || storeTeams;
  const { current: saved, loading, saving } = useAppSelector((s) => s.playingXI);

  const [teamId, setTeamId] = useState(initialTeamId || idOf(initialXI?.teamId));
  const [format, setFormat] = useState(initialXI?.format || initialFormat);
  const [xiIds, setXiIds] = useState([]);
  const [subIds, setSubIds] = useState([]);
  const [captainId, setCaptainId] = useState("");
  const [viceCaptainId, setViceCaptainId] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(null);
  const [filledFor, setFilledFor] = useState(null);

  const team = useMemo(() => teams.find((t) => t._id === teamId), [teams, teamId]);

  const roster = useMemo(
    () => (team?.players || EMPTY).filter(Boolean).map(toRosterPlayer),
    // () => (team?.players || EMPTY).filter((p) => typeof p === "object").map(toRosterPlayer),
    [team]
  );
  const byId = useMemo(() => Object.fromEntries(roster.map((p) => [p.id, p])), [roster]);

  useEffect(() => {
    if (!initialXI || roster.length === 0 || filledFor === initialXI._id) return;
    const inRoster = (id) => !!byId[id];
    const xi = (initialXI.players || []).map(idOf).filter(inRoster);
    const cap = idOf(initialXI.captain);
    const vc = idOf(initialXI.viceCaptain);

    setXiIds(xi);
    setSubIds((initialXI.substitutes || []).map(idOf).filter(inRoster));
    setCaptainId(xi.includes(cap) ? cap : "");
    setViceCaptainId(xi.includes(vc) ? vc : "");
    setFilledFor(initialXI._id);
  }, [initialXI, roster, byId, filledFor]);

  useEffect(() => {
    if (initialXI) return;
    setXiIds([]);
    setSubIds([]);
    setCaptainId("");
    setViceCaptainId("");
    setSearch("");
    setActiveFilter(null);
    dispatch(clearPlayingXI());
    if (!teamId) return;

    let stale = false;
    dispatch(fetchPlayingXI({ teamId, format }))
      .unwrap()
      .catch((err) => {
        if (!stale) toast.error(typeof err === "string" ? err : "Failed to load Playing XI");
      });
    return () => {
      stale = true;
    };
  }, [teamId, format, dispatch, initialXI]);

  useEffect(() => {
    if (initialXI || !saved || String(saved.teamId) !== teamId || saved.format !== format) return;
    const inRoster = (id) => !!byId[id];
    const xi = (saved.players || []).map(String).filter(inRoster);
    setXiIds(xi);
    setSubIds((saved.substitutes || []).map(String).filter(inRoster));
    setCaptainId(xi.includes(String(saved.captain)) ? String(saved.captain) : "");
    setViceCaptainId(xi.includes(String(saved.viceCaptain)) ? String(saved.viceCaptain) : "");
  }, [saved, teamId, format, byId, initialXI]);

  const xiSet = useMemo(() => new Set(xiIds), [xiIds]);
  const subSet = useMemo(() => new Set(subIds), [subIds]);

  const counts = useMemo(() => {
    const c = { batter: 0, allrounder: 0, bowler: 0, keeper: 0 };
    roster.forEach((p) => c[p.category]++);
    return c;
  }, [roster]);

  const rosterByCategory = useMemo(() => {
    const grouped = { batter: [], allrounder: [], bowler: [], keeper: [] };
    roster
      .filter(
        (p) =>
          (!activeFilter || p.category === activeFilter) &&
          p.name.toLowerCase().includes(search.trim().toLowerCase())
      )
      .forEach((p) => grouped[p.category].push(p));
    return grouped;
  }, [roster, activeFilter, search]);

  // const sections = useMemo(() => {
  //   const g = { batter: [], allrounder: [], bowler: [], keeper: [], substitute: [] };
  //   xiIds.forEach((id) => byId[id] && g[byId[id].category].push(byId[id]));
  //   subIds.forEach((id) => byId[id] && g.substitute.push(byId[id]));
  //   return g;
  // }, [xiIds, subIds, byId]);

  const sections = useMemo(() => {
  const g = { batter: [], allrounder: [], bowler: [], keeper: [], substitute: [] };
  xiIds.forEach((id) => {
    const p = byId[id];
    if (p) g[p.category]?.push(p);
  });
  subIds.forEach((id) => {
    const p = byId[id];
    if (p) g.substitute.push(p);
  });
  return g;
}, [xiIds, subIds, byId]);

  const xiCount = xiIds.length;
  const isComplete = xiCount === XI_TARGET;
  const canSave = isComplete && captainId && viceCaptainId && captainId !== viceCaptainId;
  const xiPlayers = xiIds.map((id) => byId[id]).filter(Boolean);
  const progressPct = Math.min(100, Math.round((xiCount / XI_TARGET) * 100));

  const addToXI = (id) => {
    if (xiSet.has(id) || subSet.has(id) || xiIds.length >= XI_TARGET) return;
    setXiIds((prev) => [...prev, id]);
  };

  const addAsSub = (id) => {
    if (xiSet.has(id) || subSet.has(id) || subIds.length >= MAX_SUBS) return;
    setSubIds((prev) => [...prev, id]);
  };

  const autoFillRemaining = () => {
    if (xiIds.length >= XI_TARGET) return;
    const pool = roster.filter((p) => !xiSet.has(p.id) && !subSet.has(p.id));
    const needed = XI_TARGET - xiIds.length;
    const picks = pool.slice(0, needed).map((p) => p.id);
    if (!picks.length) return;
    const nextXI = [...xiIds, ...picks];
    setXiIds(nextXI);
    if (!captainId && nextXI[0]) setCaptainId(nextXI[0]);
    if (!viceCaptainId && nextXI[1]) setViceCaptainId(nextXI[1]);
    toast.success(`Added ${picks.length} player${picks.length > 1 ? "s" : ""} to XI`);
  };

  const removePlayer = (id) => {
    setXiIds((prev) => prev.filter((x) => x !== id));
    setSubIds((prev) => prev.filter((x) => x !== id));
    if (captainId === id) setCaptainId("");
    if (viceCaptainId === id) setViceCaptainId("");
  };

  const reorderSection = (roleKey, from, to) => {
    if (roleKey === "substitute") {
      setSubIds((prev) => {
        const list = [...prev];
        const [moved] = list.splice(from, 1);
        list.splice(to, 0, moved);
        return list;
      });
      return;
    }
    setXiIds((prev) => {
      const section = prev.filter((id) => byId[id].category === roleKey);
      const [moved] = section.splice(from, 1);
      section.splice(to, 0, moved);
      let i = 0;
      return prev.map((id) => (byId[id].category === roleKey ? section[i++] : id));
    });
  };

  const clearXI = () => {
    setXiIds([]);
    setSubIds([]);
    setCaptainId("");
    setViceCaptainId("");
  };

  const handleSave = async () => {
    if (!canSave || saving) return;
    try {
      await dispatch(
        savePlayingXI({
          teamId,
          format,
          players: xiIds,
          substitutes: subIds,
          captain: captainId,
          viceCaptain: viceCaptainId,
        })
      ).unwrap();
      toast.success("Playing XI saved");
      onSaved?.();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to save Playing XI");
    }
  };

  const hint = !teamId
    ? null
    : loading
      ? "Loading saved Playing XI..."
      : roster.length < XI_TARGET
        ? `This team has only ${roster.length} players. Edit the team to add more.`
        : !isComplete
          ? `Select ${XI_TARGET - xiCount} more ${XI_TARGET - xiCount === 1 ? "player" : "players"} to complete your XI.`
          : !captainId || !viceCaptainId
            ? "Choose a captain and a vice captain to save."
            : null;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isEdit ? "Edit Playing XI" : "Create Playing XI"}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {isEdit
                ? "Update the players, captain and vice captain, then save."
                : "Select and arrange your best 11 players for the match."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <HeaderSelect
              label="Team"
              tone="indigo"
              value={teamId}
              disabled={isEdit}
              onChange={(e) => {
                const nextId = e.target.value;
                setTeamId(nextId);
                onTeamChange?.(nextId);
              }}
            >
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.playerCount ?? t.players?.length ?? 0} players)
                </option>
              ))}
            </HeaderSelect>
            <HeaderSelect
              label="Format"
              tone="emerald"
              value={format}
              disabled={isEdit}
              onChange={(e) => setFormat(e.target.value)}
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </HeaderSelect>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          {/* LEFT: team roster */}
          <div className="h-fit rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 lg:sticky lg:top-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Team Squad ({roster.length})
              </h2>
              {activeFilter && (
                <button
                  type="button"
                  onClick={() => setActiveFilter(null)}
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  Show all
                </button>
              )}
            </div>

            {!teamId ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Select a team to load its players.
              </p>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap gap-2">
                  {FILTER_ORDER.filter((k) => k !== "keeper" || counts.keeper > 0).map((k) => (
                    <RoleFilterCard
                      key={k}
                      roleKey={k}
                      count={counts[k]}
                      active={activeFilter === k}
                      onClick={() => setActiveFilter((prev) => (prev === k ? null : k))}
                    />
                  ))}
                </div>

                <div className="relative mb-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search players..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-sm text-slate-700 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="-mr-1 max-h-[68vh] space-y-5 overflow-y-auto pr-1">
                  {FILTER_ORDER.map((k) => {
                    const list = rosterByCategory[k];
                    if (!list.length) return null;
                    const meta = ROLE_META[k];
                    const colors = COLOR_CLASSES[meta.color];
                    return (
                      <div key={k}>
                        <div className="mb-1.5 flex items-center gap-1.5 px-2.5">
                          <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
                          <h3 className={`text-[11px] font-bold tracking-wider ${colors.chipText}`}>
                            {meta.short} ({list.length})
                          </h3>
                        </div>
                        <div className="space-y-0.5">
                          {list.map((p) => (
                            <RosterRow
                              key={p.id}
                              player={p}
                              status={xiSet.has(p.id) ? "xi" : subSet.has(p.id) ? "sub" : null}
                              xiFull={xiIds.length >= XI_TARGET}
                              subsFull={subIds.length >= MAX_SUBS}
                              onAddXI={addToXI}
                              onAddSub={addAsSub}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {roster.length === 0 && (
                    <p className="py-6 text-center text-sm text-slate-400">
                      This team has no players yet.
                    </p>
                  )}
                  {roster.length > 0 && FILTER_ORDER.every((k) => !rosterByCategory[k].length) && (
                    <p className="py-6 text-center text-sm text-slate-400">
                      No players match your search.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* RIGHT: Playing XI */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-5 w-1 rounded-full bg-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Playing XI ({xiCount}/{XI_TARGET}) · {subIds.length}/{MAX_SUBS} subs
                  </h2>
                  {isComplete && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                      Ready
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="h-1.5 w-40 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isComplete ? "bg-emerald-500" : "bg-indigo-600"
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">{progressPct}%</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isComplete && roster.length > xiCount && (
                  <button
                    type="button"
                    onClick={autoFillRemaining}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100/80"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Auto-fill XI
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearXI}
                  disabled={!xiCount && !subIds.length}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear XI
                </button>
              </div>
            </div>

            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50/80 px-3.5 py-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <p className="text-xs text-sky-800">
                Use <strong>+</strong> to add a player to the XI or <strong>Sub</strong> for a substitute. Drag cards to reorder within a role, or click <strong>×</strong> to return a player.
              </p>
            </div>

            <div className="space-y-4">
              {SECTION_ORDER.map((k) => (
                <XISection
                  key={k}
                  roleKey={k}
                  players={sections[k]}
                  captainId={captainId}
                  viceCaptainId={viceCaptainId}
                  onRemove={removePlayer}
                  onReorder={reorderSection}
                />
              ))}
              {xiCount === 0 && subIds.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-sm text-slate-400">
                  {teamId
                    ? "No players selected yet. Add players from the squad on the left or click Auto-fill XI."
                    : "Choose a team and format at the top to start."}
                </div>
              )}
            </div>

            {/* Captain / Vice Captain + Save */}
            <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 lg:flex-row lg:items-end">
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    label: "Captain",
                    tag: "C",
                    tagBg: "bg-amber-500",
                    Icon: Crown,
                    value: captainId,
                    set: setCaptainId,
                    other: viceCaptainId,
                  },
                  {
                    label: "Vice Captain",
                    tag: "VC",
                    tagBg: "bg-sky-500",
                    Icon: ShieldCheck,
                    value: viceCaptainId,
                    set: setViceCaptainId,
                    other: captainId,
                  },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <f.Icon className="h-3.5 w-3.5 text-slate-400" />
                      {f.label}
                      <span
                        className={`flex h-4 min-w-[18px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white ${f.tagBg}`}
                      >
                        {f.tag}
                      </span>
                    </label>
                    <div className="relative">
                      <select
                        value={f.value}
                        onChange={(e) => f.set(e.target.value)}
                        disabled={!xiPlayers.length}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                      >
                        <option value="">Select {f.label.toLowerCase()}</option>
                        {xiPlayers.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.id === f.other}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSave}
                disabled={!canSave || saving}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition lg:w-auto ${
                  canSave && !saving
                    ? "bg-indigo-600 shadow-indigo-600/20 hover:bg-indigo-700"
                    : "cursor-not-allowed bg-slate-300"
                }`}
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Playing XI"}
              </button>
            </div>
            {hint && <p className="mt-2.5 text-right text-xs font-medium text-amber-600">{hint}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}