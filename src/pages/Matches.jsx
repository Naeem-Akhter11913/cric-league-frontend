import React, { useEffect, useMemo, useState } from 'react'
import {
    Trophy, Radio, CalendarDays, CheckCircle2, XCircle, Plus, MapPin, FileText,
    ChevronDown, ChevronLeft, ChevronRight, Eye, Pencil, Ban, UserRound, Play
} from 'lucide-react';

import { useNavigate, Link } from 'react-router-dom';

import toast from 'react-hot-toast';
import Modal from '../model/Modal';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    fetchMatches, fetchMatchStats, fetchMatchOptions, createMatch, updateMatch, cancelMatch,
} from '../store/action/match.action';
import MatchDetails from '../components/MatchDetails';
import ScheduleForm from '../components/ScheduleForm';
import MatchesTable from '../components/MatchesTable';

const TABS = [
    { label: "All Matches", icon: "grid" },
    { label: "Live", icon: "dot", dotColor: "#DC2626" },
    { label: "Upcoming", icon: CalendarDays },
    { label: "Completed", icon: CheckCircle2 },
    { label: "Cancelled", icon: XCircle },
];



const PALETTE = [
    ["#F2B84B", "#7A4B00"], ["#1E3A8A", "#FFFFFF"], ["#2563EB", "#FFFFFF"], ["#059669", "#FFFFFF"],
    ["#4338CA", "#FFFFFF"], ["#16A34A", "#FFFFFF"], ["#DB2777", "#FFFFFF"], ["#EA580C", "#FFFFFF"],
];
const hash = (s = "") => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const TeamCrest = ({ team, size = 24 }) => {
    const name = team?.name || "TBD";
    if (team?.logoUrl) {
        return <img src={team.logoUrl} alt={name} style={{ width: size, height: size }} className="rounded-full object-cover shrink-0" />;
    }
    const [bg, fg] = PALETTE[hash(name) % PALETTE.length];
    const label = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    return (
        <div
            className="rounded-full flex items-center justify-center font-bold shrink-0"
            style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.34 }}
        >
            {label}
        </div>
    );
};

const venueLabel = (v) => {
    if (!v) return "Venue TBD";
    const city = v.address && typeof v.address === "object" ? v.address.city : "";
    return [v.name, city].filter(Boolean).join(", ");
};

const fmtTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const dateParts = (d) => {
    const x = new Date(d);
    return {
        day: x.toLocaleDateString("en-IN", { day: "2-digit" }),
        month: x.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
    };
};

const matchTitle = (m) => `${m.teamA?.name} vs ${m.teamB?.name}`;
const matchMeta = (m) => `${m.tournamentId?.name || "Tournament"} • Match ${m.matchNumber ?? "-"}`;



const scoreOf = (m, team) => {
    const inn = (m.innings || []).find((i) => String(i.battingTeam) === String(team?._id));
    return inn
        ? { main: `${inn.totalRuns}/${inn.totalWickets}`, sub: `(${inn.totalOvers} Overs)` }
        : { main: "–", sub: "Yet to bat" };
};
const LiveCard = ({ m, onView, onScore }) => {
    const cur = (m.innings || [])[(m.innings || []).length - 1];
    const batting = cur && [m.teamA, m.teamB].find((t) => String(t._id) === String(cur.battingTeam));
    const need = cur?.target ? Math.max(0, cur.target - cur.totalRuns) : null;
    const ballsLeft = cur?.target ? Math.max(0, m.overs * 6 - (cur.legalBalls || 0)) : null;

    return (
        <div className="rounded-xl p-4 text-white" style={{ background: "linear-gradient(160deg, #0B0F19, #111827)" }}>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-[#DC2626] text-white text-[10px] font-bold px-2 py-1 rounded uppercase">
                        {m.status === "innings_break" ? "Innings break" : "Live"}
                    </span>
                    <span className="text-xs text-gray-300">{matchMeta(m)}</span>
                </div>
                <div className="flex gap-2 shrink-0">
                    {/* <button onClick={() => onView(m)} className="text-xs font-medium border border-white/20 rounded-lg px-3 py-1.5 hover:bg-white/10 transition-colors">
                        Details
                    </button>
                    <button onClick={() => onScore(m)} className="text-xs font-semibold bg-[#4F46E5] rounded-lg px-3 py-1.5 hover:bg-[#4338CA] transition-colors">
                        Open scoring
                    </button> */}
                    {["live", "innings_break", "completed"].includes(m.status) && (
                        <button onClick={() => onScore(m)} className="flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#4F46E5] text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors">
                            <Play size={14} /> {m.status === "completed" ? "View scorecard" : "Watch live"}
                        </button>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between gap-2 mb-4">
                {[m.teamA, m.teamB].map((t, i) => {
                    const sc = scoreOf(m, t);
                    return (
                        <React.Fragment key={t._id}>
                            {i === 1 && <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-xs text-gray-300 shrink-0">VS</div>}
                            <div className="flex flex-col items-center gap-2 flex-1">
                                <TeamCrest team={t} size={48} />
                                <div className="text-xl sm:text-2xl font-bold">{sc.main}</div>
                                <div className="text-xs text-gray-400">{sc.sub}</div>
                                <div className="text-sm font-medium text-center">{t.name}</div>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-300 border-t border-white/10 pt-3">
                {cur?.target && (
                    <span className="text-[#60A5FA]">{batting?.name} need {need} runs in {ballsLeft} balls</span>
                )}
                <span className="flex items-center gap-1"><MapPin size={11} />{venueLabel(m.venueId)}</span>
                <span className="flex items-center gap-1"><UserRound size={11} />{m.scorerId?.name || "No scorer assigned"}</span>
            </div>
        </div>
    );
};

const LiveSection = ({ list, onView, onScore, className = "" }) => (
    <div className={`bg-white border border-gray-200 rounded-xl p-4 ${className}`}>
        <div className="flex items-center gap-2 mb-3">
            <h2 className="font-semibold text-gray-900">Live Matches</h2>

            {list.items.length > 0 && (
                <span className="flex items-center gap-1 text-xs font-semibold text-red-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                    LIVE
                </span>
            )}
        </div>

        {list.items.length ? (
            <div className="flex flex-col gap-3">
                {list.items.map((m) => (
                    <LiveCard
                        key={m._id}
                        m={m}
                        onView={onView}
                        onScore={onScore}
                    />
                ))}
            </div>
        ) : (
            <p className="py-10 text-center text-sm text-gray-400">
                {list.loading ? "Loading..." : "No live matches right now."}
            </p>
        )}
    </div>
);

const UpcomingPanel = ({ list, onView, onViewAll, className = "" }) => (
    <div className={`bg-white border border-gray-200 rounded-xl p-4 ${className}`}>
        <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Upcoming Matches</h2>
            <button onClick={onViewAll} className="text-sm text-[#4F46E5] hover:underline">View All</button>
        </div>
        {list.items.length ? (
            <div className="flex flex-col gap-3">
                {list.items.map((m) => {
                    const { day, month } = dateParts(m.scheduledAt);
                    const overdue = new Date(m.scheduledAt) < new Date();
                    return (
                        <div key={m._id} className="border border-gray-100 rounded-lg p-3">
                            <div className="flex items-start gap-3">
                                <div className="flex flex-col items-center justify-center w-11 shrink-0 bg-gray-50 rounded-lg py-1.5">
                                    <span className="text-sm font-bold text-gray-900">{day}</span>
                                    <span className="text-[9px] text-gray-400">{month}</span>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 text-sm text-gray-800 mb-1 flex-wrap">
                                        <TeamCrest team={m.teamA} size={20} />
                                        <span className="font-medium truncate">{m.teamA?.name}</span>
                                        <span className="text-gray-400 text-xs">vs</span>
                                        <TeamCrest team={m.teamB} size={20} />
                                        <span className="font-medium truncate">{m.teamB?.name}</span>
                                    </div>
                                    <div className="text-xs text-gray-400">{matchMeta(m)}</div>
                                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                                        <MapPin size={11} />
                                        {venueLabel(m.venueId)}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2 shrink-0">
                                    <span className="text-xs text-gray-500 whitespace-nowrap">{fmtTime(m.scheduledAt)}</span>
                                    {overdue && <span className="text-[10px] font-semibold text-red-500">Overdue</span>}
                                    <button
                                        onClick={() => onView(m)}
                                        className="text-xs font-medium text-[#4F46E5] border border-[#4F46E5]/30 rounded-lg px-2.5 py-1 hover:bg-[#EEF2FF] transition-colors whitespace-nowrap"
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        ) : (
            <p className="py-10 text-center text-sm text-gray-400">
                {list.loading ? "Loading..." : "No upcoming matches. Schedule one to get started."}
            </p>
        )}
    </div>
);


const Matches = () => {
    const dispatch = useAppDispatch();
    const { lists, stats, options } = useAppSelector((s) => s.match);
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("All Matches");
    const [refreshKey, setRefreshKey] = useState(0);
    const [scheduleModal, setScheduleModal] = useState(null);
    const [detailsMatch, setDetailsMatch] = useState(null);
    const [saving, setSaving] = useState(false);

    // const openScoring = (m) => navigate(`/dashboard/matches/${m._id}/score`);
    // the organizer watches; the assigned scorer runs the scoring
    const openScoring = (m) => navigate(`/dashboard/live-scores?match=${m._id}`);


    const refresh = () => {
        setRefreshKey((n) => n + 1);
        dispatch(fetchMatchStats());
    };
    const onLoadError = (err) => toast.error(typeof err === "string" ? err : "Failed to load matches");

    useEffect(() => { dispatch(fetchMatchStats()); }, [dispatch]);

    const showLive = activeTab === "All Matches" || activeTab === "Live";
    const showUpcomingPanel = activeTab === "All Matches";

    useEffect(() => {
        if (!showLive) return;
        dispatch(fetchMatches({ key: "live", params: { status: "live", limit: 10 } })).unwrap().catch(onLoadError);
    }, [dispatch, showLive, refreshKey]);

    useEffect(() => {
        if (!showUpcomingPanel) return;
        dispatch(fetchMatches({ key: "upcoming", params: { status: "upcoming", limit: 5 } })).unwrap().catch(onLoadError);
    }, [dispatch, showUpcomingPanel, refreshKey]);

    // useEffect(() => {
    //     if (!showLive) return;
    //     const t = setInterval(() => {
    //         dispatch(fetchMatches({ key: "live", params: { status: "live", limit: 10 } }));
    //         dispatch(fetchMatchStats());
    //     }, 15000);
    //     return () => clearInterval(t);
    // }, [dispatch, showLive]);

    const val = (n) => (stats ? n ?? 0 : "–");
    const statCards = [
        { label: "Total Matches", value: val(stats?.total), sub: "All time", icon: Trophy, bg: "#EEF2FF", fg: "#4F46E5" },
        { label: "Live Matches", value: val(stats?.live), sub: "Ongoing Now", icon: Radio, bg: "#FDF2F8", fg: "#DB2777" },
        { label: "Upcoming Matches", value: val(stats?.upcoming), sub: stats ? `${stats.upcomingNext7Days} in next 7 days` : "Next 7 Days", icon: CalendarDays, bg: "#EFF6FF", fg: "#2563EB" },
        { label: "Completed Matches", value: val(stats?.completed), sub: "Played", icon: CheckCircle2, bg: "#ECFDF5", fg: "#16A34A" },
        { label: "Cancelled Matches", value: val(stats?.cancelled), sub: "Cancelled or abandoned", icon: XCircle, bg: "#F3F4F6", fg: "#6B7280" },
    ];

    const openSchedule = (match = null) => {
        setDetailsMatch(null);
        setScheduleModal(match ? { mode: "edit", match } : { mode: "create" });
        dispatch(fetchMatchOptions());
    };

    const handleSave = async (payload) => {
        try {
            setSaving(true);
            if (scheduleModal.mode === "edit") {
                await dispatch(updateMatch({ id: scheduleModal.match._id, payload })).unwrap();
                toast.success("Match updated");
            } else {
                await dispatch(createMatch(payload)).unwrap();
                toast.success("Match scheduled");
            }
            setScheduleModal(null);
            refresh();
        } catch (err) {
            toast.error(typeof err === "string" ? err : "Failed to save match");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = async (m) => {
        const reason = window.prompt(`Cancel ${matchTitle(m)}? Add a reason (optional):`, "");
        if (reason === null) return false;
        try {
            await dispatch(cancelMatch({ id: m._id, reason })).unwrap();
            toast.success("Match cancelled");
            setDetailsMatch(null);
            refresh();
            return true;
        } catch (err) {
            toast.error(typeof err === "string" ? err : "Failed to cancel match");
            return false;
        }
    };

    const tableProps = { refreshKey, onView: setDetailsMatch, onEdit: openSchedule, onCancel: handleCancel, onScore: openScoring };

    return (
        <div className="h-screen overflow-y-auto no-scrollbar bg-[#F7F7F9]">
            <style>{`
                .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
                .no-scrollbar::-webkit-scrollbar { display: none; }
            `}</style>

            <div className="p-4 sm:p-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Matches</h1>
                    <p className="text-sm text-gray-500 mt-1">View, manage and track all tournament matches</p>
                </div>

                {/* Tabs + Schedule button */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-6">
                    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 overflow-x-auto no-scrollbar w-full lg:w-auto">
                        {TABS.map((t) => {
                            const isActive = activeTab === t.label;
                            return (
                                <button
                                    key={t.label}
                                    onClick={() => setActiveTab(t.label)}
                                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${isActive ? "bg-[#EEF2FF] text-[#4F46E5]" : "text-gray-500 hover:bg-gray-50"}`}
                                >
                                    {t.icon === "dot" ? (
                                        <span className="w-2 h-2 rounded-full" style={{ background: t.dotColor }}></span>
                                    ) : t.icon === "grid" ? (
                                        <Trophy size={15} />
                                    ) : (
                                        <t.icon size={15} />
                                    )}
                                    {t.label}
                                </button>
                            );
                        })}
                    </div>
                    <button
                        onClick={() => openSchedule()}
                        className="flex items-center justify-center gap-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shrink-0"
                    >
                        <Plus size={16} />
                        Schedule New Match
                    </button>
                </div>

                {/* Stat cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                    {statCards.map((s, i) => (
                        <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 flex items-start gap-3 hover:shadow-sm transition-shadow">
                            <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: s.bg }}>
                                <s.icon size={19} style={{ color: s.fg }} />
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs sm:text-sm text-gray-500 truncate">{s.label}</div>
                                <div className="text-xl sm:text-2xl font-bold text-gray-900">{s.value}</div>
                                <div className="text-xs text-gray-400 truncate">{s.sub}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tab content */}
                {activeTab === "All Matches" && (
                    <>
                        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mb-6 items-start">
                            <LiveSection list={lists.live} onView={setDetailsMatch} className="xl:col-span-3" onScore={openScoring} />
                            <UpcomingPanel list={lists.upcoming} onView={setDetailsMatch} onViewAll={() => setActiveTab("Upcoming")} className="xl:col-span-2" />
                        </div>
                        <MatchesTable key="completed" status="completed" title="Completed Matches" {...tableProps} />
                    </>
                )}
                {activeTab === "Live" && <div className="mb-6"><LiveSection list={lists.live} onView={setDetailsMatch} onScore={openScoring} /></div>}
                {activeTab === "Upcoming" && <MatchesTable key="upcoming" status="upcoming" title="Upcoming Matches" {...tableProps} />}
                {activeTab === "Completed" && <MatchesTable key="completed-tab" status="completed" title="Completed Matches" {...tableProps} />}
                {activeTab === "Cancelled" && <MatchesTable key="cancelled" status="cancelled" title="Cancelled Matches" {...tableProps} />}
            </div>

            {/* Schedule / edit modal */}
            <Modal open={!!scheduleModal} onClose={() => setScheduleModal(null)} islogin>
                {scheduleModal && (options ? (
                    <ScheduleForm
                        key={scheduleModal.mode === "edit" ? scheduleModal.match._id : "new"}
                        options={options}
                        initial={scheduleModal.mode === "edit" ? scheduleModal.match : null}
                        saving={saving}
                        onSubmit={handleSave}
                        onClose={() => setScheduleModal(null)}
                    />
                ) : (
                    <p className="py-10 px-8 text-sm text-gray-400">Loading form...</p>
                ))}
            </Modal>

            {/* Details modal */}
            <Modal open={!!detailsMatch} onClose={() => setDetailsMatch(null)} islogin>
                {detailsMatch && (
                    <MatchDetails
                        m={detailsMatch}
                        onClose={() => setDetailsMatch(null)}
                        onEdit={openSchedule}
                        onCancel={handleCancel}
                        onScore={openScoring}
                    />
                )}
            </Modal>
        </div>
    )
}

export default Matches