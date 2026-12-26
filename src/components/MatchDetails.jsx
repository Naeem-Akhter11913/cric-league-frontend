
import {
    Plus, Pencil, Ban, Play, CalendarClock, Landmark, CircleDot, UserCheck, Coins, Info, Award, Share2, Printer, Download
} from 'lucide-react';
import { useState } from 'react';

const PALETTE = [
    ["#F2B84B", "#7A4B00"], ["#1E3A8A", "#FFFFFF"], ["#2563EB", "#FFFFFF"], ["#059669", "#FFFFFF"],
    ["#4338CA", "#FFFFFF"], ["#16A34A", "#FFFFFF"], ["#DB2777", "#FFFFFF"], ["#EA580C", "#FFFFFF"],
];
const STATUS_STYLE = {
    scheduled: "bg-blue-50 text-blue-600", toss_done: "bg-indigo-50 text-indigo-600",
    live: "bg-red-50 text-red-600", innings_break: "bg-amber-50 text-amber-600",
    completed: "bg-[#DCFCE7] text-[#16A34A]", cancelled: "bg-gray-100 text-gray-500",
    abandoned: "bg-orange-50 text-orange-600",
};

const STATUS_LABEL = {
    scheduled: "Scheduled", toss_done: "Toss done", live: "Live", innings_break: "Innings break",
    completed: "Completed", cancelled: "Cancelled", abandoned: "Abandoned",
};
const DETAIL_TABS = ["Summary", "Scorecard", "Ball-by-Ball", "Squads", "Stats", "Timeline"];
const hash = (s = "") => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const matchTitle = (m) => `${m.teamA?.name} vs ${m.teamB?.name}`;
const matchMeta = (m) => `${m.tournamentId?.name || "Tournament"} • Match ${m.matchNumber ?? "-"}`;
const isUpcomingStatus = (s) => s === "scheduled" || s === "toss_done";
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const fmtTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const fmtDateTime = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;
const venueLabel = (v) => {
    if (!v) return "Venue TBD";
    const city = v.address && typeof v.address === "object" ? v.address.city : "";
    return [v.name, city].filter(Boolean).join(", ");
};
const idOf = (v) => String(v && typeof v === "object" ? v._id : v ?? "");
const outlineBtn =
    "flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";


const InfoItem = ({ icon: Icon, label, value, children, action }) => (
    <div className="flex items-start gap-3 min-w-0">
        <div className="shrink-0 size-9 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
            <Icon size={17} />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-xs uppercase text-gray-400">{label}</p>
            <p className="text-sm font-medium text-gray-900">{value || "—"}</p>
            {children}
        </div>
        {action}
    </div>
);

const CompareBar = ({ label, a, b }) => {
    const total = Number(a) + Number(b);
    const aWidth = total ? (Number(a) / total) * 100 : 50;
    return (
        <div className="rounded-lg border border-gray-100 p-3">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span>{label}: <b className="text-gray-900">{a}</b></span>
                <b className="text-gray-900">{b}</b>
            </div>
            <div className="flex gap-0.5 h-1 overflow-hidden rounded-full">
                <div className="bg-emerald-500" style={{ width: `${aWidth}%` }} />
                <div className="flex-1 bg-orange-500" />
            </div>
        </div>
    );
};

const inningsOf = (m, team) => (m.innings || []).find((i) => idOf(i.battingTeam) === idOf(team));

// Cricket overs: 16.4 means 16 overs and 4 balls
const runRate = (inn) => {
    if (!inn) return null;
    const [o, b = 0] = String(inn.totalOvers ?? 0).split(".").map(Number);
    const balls = inn.legalBalls || o * 6 + b;
    return balls ? ((inn.totalRuns * 6) / balls).toFixed(2) : null;
};

// e.g. Sun, 27 Dec 2026 • 11:27 PM
const designDate = (d) =>
    `${new Date(d).toLocaleDateString("en-GB", { weekday: "short" })}, ${fmtDate(d)} • ${new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;


const shareMatch = async (m) => {
    const text = [matchTitle(m), fmtDateTime(m.scheduledAt), m.result?.summary].filter(Boolean).join(" • ");
    try {
        if (navigator.share) return await navigator.share({ text });
        await navigator.clipboard.writeText(text);
        toast.success("Match details copied");
    } catch (err) {
        if (err?.name !== "AbortError") toast.error("Could not share the match");
    }
};

const TeamBlock = ({ team, score }) => (
    <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
        <TeamCrest team={team} size={52} />
        <span className="mt-1 text-sm font-semibold text-gray-900 text-center">{team?.name}</span>
        {score && (
            <span className="text-sm text-gray-600">
                {score.totalRuns}/{score.totalWickets} <span className="text-xs text-gray-400">({score.totalOvers} ov)</span>
            </span>
        )}
    </div>
);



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
const StatusBadge = ({ status }) => (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLE[status] || "bg-gray-100 text-gray-500"}`}>
        {STATUS_LABEL[status] || status}
    </span>
);
const MatchDetails = ({ m, onClose, onEdit, onCancel, onScore }) => {
    const [tab, setTab] = useState("Summary");

    const scoreA = inningsOf(m, m.teamA);
    const scoreB = inningsOf(m, m.teamB);
    const potmName = m.playerOfMatch?.player?.userId?.name;
    const rrA = runRate(scoreA);
    const rrB = runRate(scoreB);
    const isCompleted = m.status === "completed";
    const resultText =
        [m.result?.summary, m.result?.margin?.replace(/^By/, "by")].filter(Boolean).join(" ") ||
        (m.result?.isTie ? "Tied" : m.result?.isNoResult ? "No result" : "");

    return (
        <div className="flex flex-col w-full min-w-[min(90vw,640px)] max-w-2xl max-h-[85vh] px-6 py-4">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 pb-3 pr-10 border-b border-gray-100">
                <h2 className="text-base font-semibold text-gray-900">{matchMeta(m)}</h2>
                <div className="flex items-center gap-3">
                    <StatusBadge status={m.status} />
                </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-5">
                <div className="flex items-start justify-between gap-2">
                    <TeamBlock team={m.teamA} score={scoreA} />
                    <div className="flex flex-col items-center gap-2 text-center">
                        <span className="text-sm text-gray-400">VS</span>
                        {isCompleted && resultText && (
                            <span className="px-3 py-1 rounded-md bg-emerald-50 text-xs font-medium text-emerald-700">
                                Completed • {resultText}
                            </span>
                        )}
                    </div>
                    <TeamBlock team={m.teamB} score={scoreB} />
                </div>

                {potmName && (
                    <div className="flex justify-center mt-3">
                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-gray-200 bg-gray-50 text-xs text-gray-600">
                            <Award size={13} /> POTM: {potmName}
                            {m.playerOfMatch.summary && ` • ${m.playerOfMatch.summary}`}
                        </span>
                    </div>
                )}

                <div role="tablist" className="flex gap-1 mt-5 p-1 rounded-lg bg-gray-100 overflow-x-auto">
                    {DETAIL_TABS.map((t) => (
                        <button
                            key={t}
                            role="tab"
                            aria-selected={tab === t}
                            onClick={() => setTab(t)}
                            className={`flex-1 whitespace-nowrap px-3 py-1.5 rounded-md text-sm transition-colors ${tab === t ? "bg-white font-semibold text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {tab !== "Summary" ? (
                    <div className="py-8 text-center text-sm text-gray-400">
                        No {tab.toLowerCase()} data yet
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 mt-5">
                            <InfoItem icon={CalendarClock} label="Date & time" value={designDate(m.scheduledAt)} />

                            <InfoItem icon={Landmark} label="Venue" value={venueLabel(m.venueId)} />

                            <InfoItem icon={CircleDot} label="Format" value={m.overs ? `${m.format} • ${m.overs} Overs` : m.format}>
                            </InfoItem>

                            <InfoItem
                                icon={UserCheck}
                                label="Scorer"
                                value={m.scorerId?.name || "Assign Scorer"}
                                action={m.status === "scheduled" && (
                                    <button onClick={() => onEdit(m)} className="flex items-center gap-1 h-8 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50">
                                        <Plus size={13} /> {m.scorerId ? "Change" : "Add Scorer"}
                                    </button>
                                )}
                            />

                            {m.toss?.winner && (
                                <InfoItem icon={Coins} label="Toss" value={`${m.toss.winner.name} won toss & chose to ${m.toss.decision}`} />
                            )}

                            {isCompleted && (
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50 text-emerald-700">
                                    <Info size={18} className="shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs uppercase opacity-70">Result</p>
                                        <p className="text-sm font-medium">{resultText || "—"}</p>
                                    </div>
                                </div>
                            )}

                            {(m.status === "cancelled" || m.status === "abandoned") && m.cancelReason && (
                                <InfoItem icon={Info} label="Reason" value={m.cancelReason} />
                            )}
                        </div>

                        {rrA && rrB && (
                            <div className="mt-4">
                                <CompareBar label="Run Rate" a={rrA} b={rrB} />
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
                <div className="flex flex-wrap items-center gap-2">
                    {m.status === "scheduled" && (
                        <button onClick={() => onEdit(m)} className={outlineBtn}>
                            <Pencil size={14} /> Edit
                        </button>
                    )}
                    <button
                        onClick={() => {
                            onClose();
                            onScore(m);
                        }}
                        className="flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#4F46E5] text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors"
                    >
                        <Play size={14} />
                        {m.status === "scheduled" ? "Start match" : "Open scoring"}
                    </button>
                    {isCompleted && (
                        <button disabled title="Coming soon" className={outlineBtn}>
                            View Highlights
                        </button>
                    )}
                    {isUpcomingStatus(m.status) && (
                        <button onClick={() => onCancel(m)} className="flex items-center gap-1.5 h-10 px-4 rounded-lg border border-rose-200 text-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors">
                            <Ban size={14} /> Cancel match
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={onClose} className={outlineBtn}>Close</button>
                    {[
                        ["Share", Share2, shareMatch],
                        ["Print", Printer],
                        ["Download", Download],
                    ].map(([label, Icon, handler]) => (
                        <button key={label} onClick={() => handler?.(m)} disabled={!handler} aria-label={label} title={label} className={`${outlineBtn} w-10 !px-0`}>
                            <Icon size={15} />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MatchDetails;