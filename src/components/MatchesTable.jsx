import { useEffect, useMemo, useState } from "react";
import {
    FileText,ChevronDown, ChevronLeft, ChevronRight, Eye, Pencil, Ban, Play
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchMatches } from "../store/action/match.action";


const PALETTE = [
    ["#F2B84B", "#7A4B00"], ["#1E3A8A", "#FFFFFF"], ["#2563EB", "#FFFFFF"], ["#059669", "#FFFFFF"],
    ["#4338CA", "#FFFFFF"], ["#16A34A", "#FFFFFF"], ["#DB2777", "#FFFFFF"], ["#EA580C", "#FFFFFF"],
];
const hash = (s = "") => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const isUpcomingStatus = (s) => s === "scheduled" || s === "toss_done";

const StatusBadge = ({ status }) => (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLE[status] || "bg-gray-100 text-gray-500"}`}>
        {STATUS_LABEL[status] || status}
    </span>
);
const venueLabel = (v) => {
    if (!v) return "Venue TBD";
    const city = v.address && typeof v.address === "object" ? v.address.city : "";
    return [v.name, city].filter(Boolean).join(", ");
};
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
const MatchCell = ({ m }) => (
    <div className="flex items-center gap-2 whitespace-nowrap">
        <TeamCrest team={m.teamA} size={22} />
        <span className="text-gray-800">{m.teamA?.name}</span>
        <span className="text-gray-400 text-xs">vs</span>
        <TeamCrest team={m.teamB} size={22} />
        <span className="text-gray-800">{m.teamB?.name}</span>
    </div>
);

const IconBtn = ({ title, onClick, tone = "default", children }) => (
    <button
        title={title}
        onClick={onClick}
        className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${tone === "danger" ? "text-gray-400 hover:bg-rose-50 hover:text-rose-500"
            : tone === "primary" ? "text-gray-400 hover:bg-indigo-50 hover:text-[#4F46E5]"
                : "text-gray-400 hover:bg-gray-100"
            }`}
    >
        {children}
    </button>
);
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const fmtDateTime = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;
const dateCol = { h: "DATE", cell: (m) => <span className="text-gray-500 whitespace-nowrap">{fmtDate(m.scheduledAt)}</span> };
const dateTimeCol = { h: "DATE & TIME", cell: (m) => <span className="text-gray-500 whitespace-nowrap">{fmtDateTime(m.scheduledAt)}</span> };
const matchCol = { h: "MATCH", cell: (m) => <MatchCell m={m} /> };
const tournamentCol = { h: "TOURNAMENT", cell: (m) => <span className="text-gray-600 whitespace-nowrap">{m.tournamentId?.name || "-"}</span> };
const venueCol = { h: "VENUE", cell: (m) => <span className="text-gray-500 whitespace-nowrap">{venueLabel(m.venueId)}</span> };
const statusCol = { h: "STATUS", cell: (m) => <StatusBadge status={m.status} /> };


const COLUMNS = {
    upcoming: [
        dateTimeCol, matchCol, tournamentCol, venueCol,
        { h: "SCORER", cell: (m) => <span className="text-gray-600 whitespace-nowrap">{m.scorerId?.name || "Not assigned"}</span> },
        { h: "OVERS", cell: (m) => <span className="text-gray-600">{m.overs ? `${m.format} • ${m.overs}` : m.format}</span> },
        statusCol,
    ],
    completed: [
        dateCol, matchCol,
        {
            h: "RESULT", cell: (m) => (
                <span className="text-[#4F46E5] font-medium whitespace-nowrap">
                    {m.result?.summary || (m.result?.isTie ? "Tied" : m.result?.isNoResult ? "No result" : "-")}
                </span>
            )
        },
        {
            h: "WINNER", cell: (m) => m.result?.winner ? (
                <div className="flex items-center gap-2 whitespace-nowrap">
                    <TeamCrest team={m.result.winner} size={20} />
                    <span className="text-gray-800">{m.result.winner.name}</span>
                </div>
            ) : <span className="text-gray-400">-</span>
        },
        { h: "MARGIN", cell: (m) => <span className="text-gray-600 whitespace-nowrap">{m.result?.margin || "-"}</span> },
        venueCol,
        {
            h: "PLAYER OF THE MATCH", cell: (m) => {
                const u = m.playerOfMatch?.player?.userId;
                return u ? (
                    <div className="whitespace-nowrap">
                        <div className="text-gray-800 font-medium">{u.name}</div>
                        <div className="text-xs text-gray-400">{m.playerOfMatch?.summary}</div>
                    </div>
                ) : <span className="text-gray-400">-</span>;
            }
        },
    ],
    cancelled: [
        dateTimeCol, matchCol, tournamentCol, venueCol, statusCol,
        { h: "REASON", cell: (m) => <span className="text-gray-500">{m.cancelReason || "-"}</span> },
    ],
};


const MatchesTable = ({ status, title, refreshKey, onView, onEdit, onCancel, onScore }) => {
    const dispatch = useAppDispatch();
    const { items, total, loading } = useAppSelector((s) => s.match.lists.table);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    useEffect(() => {
        dispatch(fetchMatches({ key: "table", params: { status, page, limit: perPage } }))
            .unwrap()
            .catch((err) => toast.error(typeof err === "string" ? err : "Failed to load matches"));
    }, [dispatch, status, page, perPage, refreshKey]);

    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const from = total ? (page - 1) * perPage + 1 : 0;
    const to = Math.min(page * perPage, total);
    useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

    const pageNumbers = useMemo(() => {
        const set = new Set([1, totalPages, page - 1, page, page + 1]);
        const list = [...set].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
        const out = [];
        list.forEach((p, i) => {
            if (i && p - list[i - 1] > 1) out.push(`gap-${p}`);
            out.push(p);
        });
        return out;
    }, [page, totalPages]);

    const cols = COLUMNS[status];

    return (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
            <div className="px-4 sm:px-5 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            </div>
            <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-sm min-w-[1000px]">
                    <thead>
                        <tr className="text-left text-[11px] tracking-wide text-gray-400 border-b border-gray-100">
                            {cols.map((c, i) => (
                                <th key={c.h} className={`font-medium py-3 ${i === 0 ? "px-5" : "px-3"}`}>{c.h}</th>
                            ))}
                            <th className="font-medium px-5 py-3 text-right">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((m) => (
                            <tr key={m._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors">
                                {cols.map((c, i) => (
                                    <td key={c.h} className={`py-3 ${i === 0 ? "px-5" : "px-3"}`}>{c.cell(m)}</td>
                                ))}
                                <td className="px-5 py-3">
                                    <div className="flex items-center justify-end gap-1">
                                        {/* {["scheduled", "toss_done", "live", "innings_break"].includes(m.status) && (
                                            <IconBtn title={m.status === "scheduled" ? "Start match" : "Open scoring"} tone="primary" onClick={() => onScore(m)}>
                                                <Play size={15} />
                                            </IconBtn>
                                        )} */}
                                                                                {["live", "innings_break"].includes(m.status) && (
                                            <IconBtn title="Watch live" tone="primary" onClick={() => onScore(m)}>
                                                <Play size={15} />
                                            </IconBtn>
                                        )}
                                        {status === "completed" ? (
                                            <IconBtn title="Match details" tone="primary" onClick={() => onView(m)}><FileText size={15} /></IconBtn>
                                        ) : (
                                            <IconBtn title="View details" onClick={() => onView(m)}><Eye size={15} /></IconBtn>
                                        )}
                                        {m.status === "scheduled" && (
                                            <IconBtn title="Edit" tone="primary" onClick={() => onEdit(m)}><Pencil size={15} /></IconBtn>
                                        )}
                                        {isUpcomingStatus(m.status) && (
                                            <IconBtn title="Cancel match" tone="danger" onClick={() => onCancel(m)}><Ban size={15} /></IconBtn>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {items.length === 0 && (
                            <tr>
                                <td colSpan={cols.length + 1} className="px-5 py-8 text-center text-sm text-gray-400">
                                    {loading ? "Loading matches..." : `No ${status} matches yet.`}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-4 border-t border-gray-100">
                <span className="text-xs text-gray-500">Showing {from} to {to} of {total} matches</span>
                <div className="flex items-center gap-2 flex-wrap">
                    <div className="relative">
                        <select
                            value={perPage}
                            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
                            className="h-9 pl-3 pr-8 rounded-lg border border-gray-200 text-xs text-gray-600 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
                        >
                            <option value={10}>10 per page</option>
                            <option value={25}>25 per page</option>
                            <option value={50}>50 per page</option>
                        </select>
                        <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-40"
                    >
                        <ChevronLeft size={15} />
                    </button>
                    {pageNumbers.map((p) =>
                        typeof p === "number" ? (
                            <button
                                key={p}
                                onClick={() => setPage(p)}
                                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${page === p ? "bg-[#4F46E5] text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                            >
                                {p}
                            </button>
                        ) : (
                            <span key={p} className="w-8 h-8 flex items-center justify-center text-gray-400 text-xs">…</span>
                        )
                    )}
                    <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-40"
                    >
                        <ChevronRight size={15} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MatchesTable