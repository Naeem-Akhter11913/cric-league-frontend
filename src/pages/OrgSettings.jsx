import React, { useEffect, useMemo, useState } from "react";
import {
  Settings as SettingsIcon,
  UserCircle2,
  Shield,
  Bell,
  Users,
  Trophy,
  Blocks,
  ArrowRightLeft,
  Info,
  Flame,
  FileText,
  KeyRound,
  Mail,
  Download,
  Clock,
  Database,
  HardDrive,
  Search,
  ChevronRight,
  CheckCircle2,
  X,
} from "lucide-react";
import DashboardFooter from "../components/DashboardFooter";
import GeneralSettings from "../components/GeneralSettings";
import Profile from "../components/Profile";
import Security from "../components/Security";
import Notifications from "../components/Notifications";
import UsersRoles from "../components/UsersRoles";
import TournamentSettings from "../components/TournamentSettings";
import Integrations from "../components/Integrations";
import BackupRestore from "../components/BackupRestore";
import About from "../components/About";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import toast from "react-hot-toast";
import { updateMyProfile } from "../store/action/player.action";
import { clearPlayerSuccess, clearSelectedPlayer } from "../store/Slice/playerSlice";
import { organizerList } from "../store/action/organizer.action";

/* ------------------------------------------------------------------ */
/* Config & static data                                               */
/* ------------------------------------------------------------------ */

const MENU_GROUPS = [
  {
    title: "Account",
    items: [
      { icon: SettingsIcon, label: "General", desc: "Basic application settings" },
      { icon: UserCircle2, label: "Profile", desc: "Manage your profile" },
      { icon: Shield, label: "Security", desc: "Password and security options" },
      { icon: Bell, label: "Notifications", desc: "Notification preferences" },
    ],
  },
  {
    title: "Organization",
    items: [
      { icon: Users, label: "Users & Roles", desc: "Manage users and roles" },
      { icon: Trophy, label: "Tournament Settings", desc: "Default tournament settings" },
      { icon: Blocks, label: "Integrations", desc: "Third-party integrations" },
    ],
  },
  {
    title: "System",
    items: [
      { icon: ArrowRightLeft, label: "Backup & Restore", desc: "Backup and restore data" },
      { icon: Info, label: "About", desc: "App information and updates" },
    ],
  },
];

const ALL_MENU_ITEMS = MENU_GROUPS.flatMap((g) => g.items);

const QUICK_ACTIONS = [
  { icon: Flame, label: "Clear Cache", desc: "Purge temp files", tone: "bg-orange-50 text-orange-600" },
  { icon: FileText, label: "System Logs", desc: "Audit & activity", tone: "bg-amber-50 text-amber-600" },
  { icon: KeyRound, label: "API Keys", desc: "Access tokens", tone: "bg-sky-50 text-sky-600" },
  { icon: Mail, label: "Email Templates", desc: "Customize emails", tone: "bg-violet-50 text-violet-600" },
  { icon: Download, label: "Data Export", desc: "Download backups", tone: "bg-emerald-50 text-emerald-600" },
];

const SYSTEM_INFO = [
  { icon: Info, label: "Version", value: "v2.4.1" },
  { icon: SettingsIcon, label: "Environment", value: "Production" },
  { icon: Clock, label: "Last Backup", value: "25 May 2026, 02:30 AM" },
  { icon: Database, label: "Database", value: "Connected", badge: true },
];

const INITIAL_STATE = {
  personalInfo: { dob: "", gender: "", city: "", country: "" },
  playingDetails: {
    battingStyle: "",
    bowlingStyle: "",
    playerType: "batter",
    isWicketKeeper: false,
  },
  additionalInfo: {
    isIndependent: true,
    forPlayer: "",
    availability: "Available",
  },
};

const validation = (dataToValidate) => {
  for (const [key, value] of Object.entries(dataToValidate)) {
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      const nestedError = validation(value);
      if (nestedError) return nestedError;
      continue;
    }

    if (key === "forPlayer" || key === "isWicketKeeper" || key === "isIndependent") continue;

    if (!value || value === null || value === undefined || value === "") {
      const fieldName = key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (str) => str.toUpperCase());
      return `Please fill the ${fieldName}`;
    }
  }
  return null;
};

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export default function OrgSettings() {
  const { profile, loading, error, success } = useAppSelector((state) => state.players);
  const { organizerList: organizerListData } = useAppSelector((state) => state.organizer);
  const dispatch = useAppDispatch();

  const [form, setForm] = useState(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState("General");
  const [menuQuery, setMenuQuery] = useState("");
  const [showSystemDrawer, setShowSystemDrawer] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const info = profile.personalInfo || {};
    setForm({
      personalInfo: {
        dob: info.dob ? String(info.dob).split("T")[0] : "",
        gender: info.gender || "",
        city: info.city || "",
        country: info.country || "",
      },
      playingDetails: {
        battingStyle: profile.battingStyle || "",
        bowlingStyle: profile.bowlingStyle || "",
        playerType: profile.playerType || "batter",
        isWicketKeeper: !!profile.isWicketKeeper,
      },
      additionalInfo: {
        isIndependent: true,
        forPlayer: "",
        availability: profile.availability || "Available",
      },
    });
  }, [profile]);

  const handleSubmit = (dataTobeSave) => {
    const errorValue = validation(dataTobeSave);
    if (errorValue) {
      toast.error(errorValue);
      return;
    }
    dispatch(updateMyProfile(dataTobeSave));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearSelectedPlayer());
      return;
    }
    if (success) {
      toast.success(success);
      dispatch(clearPlayerSuccess());
    }
  }, [error, success, dispatch]);

  useEffect(() => {
    dispatch(organizerList({ page: 1, limit: 20 }));
  }, [dispatch]);

  const settingsMap = {
    General: <GeneralSettings />,
    Profile: (
      <Profile
        profile={profile}
        form={form}
        setForm={setForm}
        handleSubmit={handleSubmit}
        loading={loading}
        organizerList={organizerListData}
      />
    ),
    Security: <Security />,
    Notifications: <Notifications />,
    "Users & Roles": <UsersRoles />,
    "Tournament Settings": <TournamentSettings />,
    Integrations: <Integrations />,
    "Backup & Restore": <BackupRestore />,
    About: <About />,
  };

  const activeMeta = useMemo(
    () => ALL_MENU_ITEMS.find((i) => i.label === activeTab) || ALL_MENU_ITEMS[0],
    [activeTab]
  );

  const filteredGroups = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return MENU_GROUPS;
    return MENU_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (i) => i.label.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [menuQuery]);

  return (
    <div className="h-screen overflow-y-auto bg-[#F7F7F9] no-scrollbar">
      <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Top Hero Header with Profile + System Status Pill */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-base font-bold text-white shadow-sm">
              NA
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Settings
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Naeem Akhter · <span className="text-slate-600 font-medium">Tournament Organizer</span> · naeem@example.com
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 size={14} />
              <span>v2.4.1 · DB Connected</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("Profile")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <UserCircle2 size={14} className="text-indigo-500" />
              Edit Profile
            </button>
            <button
              type="button"
              onClick={() => setShowSystemDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${showSystemDrawer
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
            >
              <Database size={14} />
              System & Quick Actions
            </button>
          </div>
        </div>

        {/* Collapsible Quick Actions + System Info Strip */}
        {showSystemDrawer && (
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quick Actions
                </h3>
                <button
                  type="button"
                  onClick={() => setShowSystemDrawer(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {QUICK_ACTIONS.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    className="group flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left transition hover:border-indigo-200 hover:bg-white hover:shadow-sm"
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${a.tone}`}>
                      <a.icon size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 group-hover:text-indigo-600">
                        {a.label}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">{a.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                System Information
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {SYSTEM_INFO.map((info) => (
                  <div key={info.label} className="space-y-0.5">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <info.icon size={12} />
                      {info.label}
                    </span>
                    {info.badge ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {info.value}
                      </span>
                    ) : (
                      <p className="font-semibold text-slate-800">{info.value}</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-slate-200/70 pt-3 text-xs">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <HardDrive size={12} className="text-slate-400" />
                    Storage Used
                  </span>
                  <span className="font-semibold text-slate-700">3.2 GB / 10 GB</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div className="h-full w-[32%] rounded-full bg-indigo-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main 2-Column Layout: Grouped Sidebar + Wide Settings Canvas */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_1fr]">
          {/* Grouped Navigation Rail */}
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto no-scrollbar">
            <div className="relative mb-4">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
                placeholder="Filter settings..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-7 text-xs text-slate-700 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
              {menuQuery && (
                <button
                  type="button"
                  onClick={() => setMenuQuery("")}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="space-y-4">
              {filteredGroups.map((group) => (
                <div key={group.title}>
                  <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {group.title}
                  </p>
                  <div className="flex flex-col gap-0.5">
                    {group.items.map((item) => {
                      const active = activeTab === item.label;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setActiveTab(item.label)}
                          className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${active
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                        >
                          <item.icon
                            size={16}
                            className={`shrink-0 ${active ? "text-indigo-600" : "text-slate-400"}`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className={`truncate text-sm ${active ? "font-semibold" : "font-medium"}`}>
                              {item.label}
                            </p>
                          </div>
                          {active && <ChevronRight size={14} className="shrink-0 text-indigo-500" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {!filteredGroups.length && (
                <p className="py-4 text-center text-xs text-slate-400">No settings match.</p>
              )}
            </div>
          </aside>

          {/* Wide Settings Content Area */}
          <main className="min-w-0 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <activeMeta.icon size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{activeMeta.label}</h2>
                  <p className="text-xs text-slate-500">{activeMeta.desc}</p>
                </div>
              </div>
            </div>

            {settingsMap[activeTab]}
          </main>
        </div>

        <DashboardFooter />
      </div>
    </div>
  );
}