import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, ChevronRight } from 'lucide-react';

export function StatCard({ label, value, sub, icon: Icon, to, bg = '#EEF2FF', fg = '#4F46E5' }) {
  const body = (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-4 hover:border-indigo-200 transition">
      <div className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center" style={{ background: bg, color: fg }}><Icon size={20} /></div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-800 truncate">{value}</p>
        {sub && <p className="text-xs text-slate-400 truncate">{sub}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

// items: [{ label, hint, to, done: true | false | null }]   (null = no status, just a shortcut)
export function Checklist({ title, items }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 p-4 font-semibold text-slate-700">{title}</h2>
      <div className="divide-y divide-slate-100">
        {items.map((it) => (
          <Link key={it.label} to={it.to} className="flex items-center gap-3 p-4 hover:bg-slate-50">
            {it.done === true && <CheckCircle2 size={20} className="shrink-0 text-emerald-500" />}
            {it.done === false && <Circle size={20} className="shrink-0 text-slate-300" />}
            {it.done === null && <ChevronRight size={20} className="shrink-0 text-slate-300" />}
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium ${it.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{it.label}</p>
              {it.hint && <p className="text-xs text-slate-500">{it.hint}</p>}
            </div>
            {!it.done && <ChevronRight size={16} className="text-slate-300" />}
          </Link>
        ))}
      </div>
    </div>
  );
}