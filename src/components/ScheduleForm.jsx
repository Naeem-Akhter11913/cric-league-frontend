import { useEffect, useRef, useState } from "react";
import {
    Trophy, Plus, MapPin, UserRound, CircleDot, Shield, ClipboardCheck, Monitor, Minus, CalendarPlus, CircleSlash2,
    ChevronDown,
    CalendarClock
} from 'lucide-react';


const FORMATS = ["T20", "T10", "ODI", "Test"];
const DEFAULT_OVERS = { T20: 20, T10: 10, ODI: 50, Test: "" };
const idOf = (v) => String(v && typeof v === "object" ? v._id : v ?? "");


const inputCls =
    "w-full h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] disabled:bg-gray-50 disabled:text-gray-400";

const fieldCls = `${inputCls} pl-10`;
const selectCls = `${inputCls} pl-10 pr-9 appearance-none`;
const stepCls = "h-full w-11 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40";


const venueLabel = (v) => {
    if (!v) return "Venue TBD";
    const city = v.address && typeof v.address === "object" ? v.address.city : "";
    return [v.name, city].filter(Boolean).join(", ");
};

const toLocalInput = (d) => {
    const x = new Date(d);
    const p = (n) => String(n).padStart(2, "0");
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`;
};


const Label = ({ children }) => (
    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">{children}</label>
);

const Field = ({ icon: Icon, select, children }) => (
    <div className="relative">
        <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        {children}
        {select && <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />}
    </div>
);

// const ScheduleForm = ({ options, initial, saving, onSubmit, onClose }) => {
// exported: the organizer dashboard schedules a match for ONE tournament with this same form
export const ScheduleForm = ({ options, initial, presetTournamentId, saving, onSubmit, onClose }) => {
    const isEdit = !!initial;
    const [f, setF] = useState(() => ({
        // tournamentId: idOf(initial?.tournamentId),
        tournamentId: idOf(initial?.tournamentId) || presetTournamentId || "",
        teamA: idOf(initial?.teamA),
        teamB: idOf(initial?.teamB),
        scheduledAt: initial?.scheduledAt ? toLocalInput(initial.scheduledAt) : "",
        venueId: idOf(initial?.venueId),
        scorerId: idOf(initial?.scorerId),
        format: initial?.format || "T20",
        overs: initial ? initial.overs ?? "" : 20,
        umpires: (initial?.umpires || []).join(", "),
        tvUmpire: initial?.tvUmpire || "",
    }));
    const [error, setError] = useState("");
    const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

    const onTournament = (id) => {
        const t = options.tournaments.find((x) => x._id === id);
        setF((p) => ({
            ...p,
            tournamentId: id,
            teamA: "", teamB: "",
            ...(t?.format && FORMATS.includes(t.format) && { format: t.format, overs: DEFAULT_OVERS[t.format] }),
            ...(t?.overs && { overs: t.overs }),
        }));
    };
    const onFormat = (fmt) => setF((p) => ({ ...p, format: fmt, overs: DEFAULT_OVERS[fmt] }));
    const teamPool = options.teamsByTournament?.[f.tournamentId] || [];
    const submit = () => {
        if (!f.tournamentId) return setError("Select a tournament");
        if (!f.teamA || !f.teamB) return setError("Select both teams");
        if (f.teamA === f.teamB) return setError("Team A and Team B must be different");
        if (!f.scorerId) return setError("Assign a scorer. The scorer starts and runs the scoring.");
        if (!f.scheduledAt) return setError("Pick a date and time");
        const changedDate = !isEdit || toLocalInput(initial.scheduledAt) !== f.scheduledAt;
        if (changedDate && new Date(f.scheduledAt) <= new Date()) return setError("Match time must be in the future");
        if (f.format !== "Test" && !(Number(f.overs) >= 1)) return setError("Enter the number of overs");
        setError("");

        onSubmit({
            tournamentId: f.tournamentId,
            teamA: f.teamA,
            teamB: f.teamB,
            venueId: f.venueId,        // "" clears it
            scorerId: f.scorerId,
            format: f.format,
            overs: f.format === "Test" ? undefined : Number(f.overs),
            scheduledAt: new Date(f.scheduledAt).toISOString(),
            umpires: f.umpires,
            tvUmpire: f.tvUmpire
        });
    };
    const dateRef = useRef(null);
    const stepOvers = (d) => set("overs", Math.min(50, Math.max(1, (Number(f.overs) || 0) + d)));
    const noOvers = f.format === "Test";
    // opened for one tournament (from the dashboard): take that tournament's format and overs
    useEffect(() => { if (!initial && presetTournamentId) onTournament(presetTournamentId); }, []);
    return (
        <div className="w-full min-w-[min(90vw,600px)] max-w-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center gap-2.5 px-4 pt-4 pb-4 pr-12">
                <CircleSlash2 size={20} className="text-gray-700" />
                <h2 className="text-lg font-bold text-gray-900">{isEdit ? "Edit Match" : "Schedule New Match"}</h2>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                        <Label>Tournament <span className="text-rose-500">*</span></Label>
                        <Field icon={Trophy} select>
                            <select value={f.tournamentId} disabled={isEdit} onChange={(e) => onTournament(e.target.value)} className={selectCls}>
                                <option value="">Select tournament</option>
                                {options.tournaments.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                            </select>
                        </Field>
                    </div>

                    <div>
                        <Label>Team A</Label>
                        <Field icon={Shield} select>
                            <select value={f.teamA} onChange={(e) => set("teamA", e.target.value)} className={selectCls}>
                                <option value="">Select team</option>
                                {teamPool.filter((t) => t._id !== f.teamB).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                            </select>
                        </Field>
                    </div>
                    <div>
                        <Label>Team B</Label>
                        <Field icon={Shield} select>
                            <select value={f.teamB} onChange={(e) => set("teamB", e.target.value)} className={selectCls}>
                                <option value="">Select team</option>
                                {teamPool.filter((t) => t._id !== f.teamA).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                            </select>
                        </Field>
                        {f.tournamentId && teamPool.length < 2 && (
                            <p className="mt-1 text-xs text-amber-600">This tournament needs at least 2 approved teams.</p>
                        )}
                    </div>

                    <div>
                        <Label>Date & time</Label>
                        <div className="flex h-10 rounded-lg border border-gray-200 overflow-hidden focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-[#4F46E5]/30">
                            <input
                                ref={dateRef}
                                type="datetime-local"
                                value={f.scheduledAt}
                                min={toLocalInput(new Date())}
                                onChange={(e) => set("scheduledAt", e.target.value)}
                                className="flex-1 min-w-0 px-3 text-sm text-gray-700 outline-none [&::-webkit-calendar-picker-indicator]:hidden"
                            />
                            <button type="button" aria-label="Open calendar" onClick={() => dateRef.current?.showPicker?.()} className={`${stepCls} border-l border-gray-200`}>
                                <CalendarClock size={16} />
                            </button>
                        </div>
                    </div>
                    <div>
                        <Label>Venue (optional)</Label>
                        <Field icon={MapPin} select>
                            <select value={f.venueId} onChange={(e) => set("venueId", e.target.value)} className={selectCls}>
                                <option value="">To be decided</option>
                                {options.venues.map((v) => <option key={v._id} value={v._id}>{venueLabel(v)}</option>)}
                            </select>
                        </Field>
                    </div>

                    <div>
                        <Label>Format</Label>
                        <Field icon={CircleDot} select>
                            <select value={f.format} onChange={(e) => onFormat(e.target.value)} className={selectCls}>
                                {FORMATS.map((x) => <option key={x} value={x}>{x}</option>)}
                            </select>
                        </Field>
                    </div>
                    <div>
                        <Label>Overs</Label>
                        <div className={`flex h-10 rounded-lg border border-gray-200 overflow-hidden ${noOvers ? "bg-gray-50" : ""}`}>
                            <button type="button" aria-label="Decrease overs" disabled={noOvers} onClick={() => stepOvers(-1)} className={stepCls}>
                                <Minus size={15} />
                            </button>
                            <input
                                type="number" min={1} max={50}
                                value={f.overs}
                                disabled={noOvers}
                                placeholder={noOvers ? "Not limited" : "Overs"}
                                onChange={(e) => set("overs", e.target.value)}
                                className="flex-1 min-w-0 bg-transparent text-center text-sm text-gray-700 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button type="button" aria-label="Increase overs" disabled={noOvers} onClick={() => stepOvers(1)} className={stepCls}>
                                <Plus size={15} />
                            </button>
                        </div>
                    </div>

                    <div className="sm:col-span-2">
                        {/* <Label>Scorer (optional)</Label> */}
                        <Label>Scorer (required)</Label>
                        <Field icon={ClipboardCheck} select>
                            <select value={f.scorerId} onChange={(e) => set("scorerId", e.target.value)} className={selectCls}>
                                {/* <option value="">Assign later</option> */}
                                <option value="">Select a scorer</option>
                                {options.scorers.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.email})</option>)}
                            </select>
                            {options.scorers.length === 0 && (
                                <p className="mt-1.5 text-xs text-amber-600">You have no scorers yet. <Link to="/dashboard/scorers" className="underline">Create a scorer account</Link> first.</p>
                            )}
                        </Field>
                    </div>
                </div>

                <div className="mt-3">
                    <Label>Umpires (optional, comma separated)</Label>
                    <Field icon={UserRound}>
                        <input value={f.umpires} onChange={(e) => set("umpires", e.target.value)} placeholder="Kumar, Ramesh" className={fieldCls} />
                    </Field>
                </div>
                <div className="mt-3">
                    <Label>TV umpire (optional)</Label>
                    <Field icon={Monitor}>
                        <input value={f.tvUmpire} onChange={(e) => set("tvUmpire", e.target.value)} placeholder="Siddharth" className={fieldCls} />
                    </Field>
                </div>

                {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
            </div>

            <div className="flex items-center justify-end gap-3 px-4 py-4 border-t border-gray-100">
                <button onClick={onClose} className="h-10 px-5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                    Cancel
                </button>
                <button
                    onClick={submit}
                    disabled={saving}
                    className="flex items-center gap-2 h-10 px-5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] transition-colors disabled:opacity-50"
                >
                    <CalendarPlus size={16} />
                    {saving ? "Saving..." : isEdit ? "Save Changes" : "Schedule Match"}
                </button>
            </div>
        </div>
    );
};

export default ScheduleForm