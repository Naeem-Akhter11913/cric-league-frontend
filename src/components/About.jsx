import React from "react";
import {
  Info,
  Trophy,
  Users,
  ShieldCheck,
  Calendar,
  FileText,
  ExternalLink,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const DEFAULT_INFO = {
  appName: "CricOps Admin",
  version: "v2.4.1",
  environment: "Production",
  buildDate: "May 2026",
  organization: "Cricket Operations Console",
  supportEmail: "support@cricops.example.com",
  docsUrl: "#",
  statusUrl: "#",
  termsUrl: "#",
  privacyUrl: "#",
};

const MODULES = [
  {
    title: "Squads & Playing XI",
    desc: "Manage internal members, outside player invites, drag-and-drop lineups, and captaincy.",
    icon: Users,
  },
  {
    title: "Tournament Rules & Entries",
    desc: "Configure formats, points, DLS/DRS toggles, clauses, and team/player approvals.",
    icon: Trophy,
  },
  {
    title: "Roles, Security & Alerts",
    desc: "Granular RBAC, 2FA backup codes, session revocation, and matchday alert routing.",
    icon: ShieldCheck,
  },
];

const CHANGELOG = [
  {
    version: "v2.4.1",
    date: "May 2026",
    note: "Sticky settings rail, grouped navigation filter, and CSV export for tournament participants.",
  },
  {
    version: "v2.4.0",
    date: "Apr 2026",
    note: "Redesigned GroupOutsiders grid/list toggle and Playing XI role-based reordering.",
  },
  {
    version: "v2.3.2",
    date: "Mar 2026",
    note: "Added scorer status toggles, 2FA recovery backup codes, and quiet-hours controls.",
  },
];

export default function About({ info: infoProp = null }) {
  const info = { ...DEFAULT_INFO, ...(infoProp || {}) };

  return (
    <div className="space-y-6">
      {/* Hero Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Info size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{info.appName}</h3>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {info.version}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={12} />
                  {info.environment}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Administrative platform for {info.organization}—built for squads, fixtures, live
                scoring workflows, and governance.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Release Build
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Calendar size={14} className="text-indigo-600" />
              {info.buildDate}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Support Contact
            </p>
            <a
              href={`mailto:${info.supportEmail}`}
              className="mt-1 block truncate text-sm font-semibold text-indigo-600 hover:underline"
            >
              {info.supportEmail}
            </a>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              System Status
            </p>
            <a
              href={info.statusUrl}
              className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
            >
              All services operational
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>

      {/* Core Capabilities */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={17} />
              </div>
              <h4 className="text-sm font-bold text-slate-900">{m.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{m.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Updates */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={17} className="text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">Recent Updates</h3>
        </div>

        <div className="divide-y divide-slate-100">
          {CHANGELOG.map((item) => (
            <div
              key={item.version}
              className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                  {item.version}
                </span>
                <p className="text-sm text-slate-700">{item.note}</p>
              </div>
              <span className="shrink-0 text-xs font-medium text-slate-400">{item.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Documentation & Legal */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-xs shadow-sm sm:px-6">
        <div className="flex items-center gap-2 text-slate-500">
          <FileText size={15} className="text-slate-400" />
          <span>Documentation & Policies</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-semibold text-indigo-600">
          <a href={info.docsUrl} className="inline-flex items-center gap-1 hover:underline">
            Organizer Guide <ExternalLink size={12} />
          </a>
          <a href={info.termsUrl} className="hover:underline">
            Terms of Service
          </a>
          <a href={info.privacyUrl} className="hover:underline">
            Privacy Policy
          </a>
        </div>
      </div>
    </div>
  );
}