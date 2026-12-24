import { useState } from "react";
import {
  Bell, LayoutGrid, Calendar, ShieldHalf, Users, Landmark,
  Megaphone, Clock, CircleCheck, ChevronRight,
} from "lucide-react";

const FILTERS = [
  { key: "all", label: "All", icon: LayoutGrid },
  { key: "match", label: "Match Updates", icon: Calendar },
  { key: "team", label: "Team Updates", icon: ShieldHalf },
  { key: "player", label: "Player Updates", icon: Users },
  { key: "org", label: "Organization Updates", icon: Landmark },
  { key: "announce", label: "Announcements", icon: Megaphone },
  { key: "reminder", label: "Reminders", icon: Clock },
];

const TYPES = {
  match: { icon: Calendar, color: "bg-[#e3edff] text-[#1457e6]" },
  team: { icon: ShieldHalf, color: "bg-[#ddf5ea] text-[#0f9d58]" },
  player: { icon: Users, color: "bg-[#ebe7ff] text-[#3f1fd6]" },
  announce: { icon: Megaphone, color: "bg-[#fff0e2] text-[#f26a0f]" },
  org: { icon: Landmark, color: "bg-[#ddf5ea] text-[#0f9d58]" },
  reminder: { icon: Bell, color: "bg-[#ebe7ff] text-[#3f1fd6]" },
};

const n = (id, type, title, text, time, unread = false) => ({ id, type, title, text, time, unread });

const DATA = [
  n(1, "match", "India vs Australia – 3rd ODI starts in 1 hour!", "The match between India and Australia will begin at 1:30 PM (IST) today at Wankhede Stadium.", "10 min ago", true),
  n(2, "team", "Rohit Sharma added to India squad", "Rohit Sharma has been included in the upcoming ODI squad against Australia.", "1 hour ago", true),
  n(3, "player", "David Warner retires from International Cricket", "Australian opener David Warner has announced his retirement from international cricket.", "3 hours ago"),
  n(4, "announce", "New Tournament: ICC Champions Trophy 2025", "The ICC Champions Trophy 2025 will be held in Pakistan from February 19, 2025.", "5 hours ago"),
  n(5, "org", "PCB announces new domestic season", "Pakistan Cricket Board has announced the domestic season schedule for 2025.", "1 day ago"),
  n(6, "reminder", "Reminder: Your upcoming match", "You have a scheduled match tomorrow against England at 3:30 PM (IST).", "1 day ago"),
  // Sample items for page 2
  n(7, "match", "Match result updated", "The scorecard for your last match is now available.", "2 days ago"),
  n(8, "team", "Team profile updated", "Your team details were updated successfully.", "3 days ago"),
];

const PAGE_SIZE = 6;
// Row heights measured from the design
const ROW_HEIGHTS = ["sm:h-[67px]", "sm:h-[68px]", "sm:h-[69px]", "sm:h-[63px]", "sm:h-[59px]", "sm:h-[59px]"];

export default function OrgNotifications() {
  const [items, setItems] = useState(DATA);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = filter === "all" ? items : items.filter((i) => i.type === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const markRead = (id) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, unread: false } : i)));

  return (
    <div className="min-h-screen bg-[#f6f5fd] px-3 pt-[25px] pb-3 font-['Inter',ui-sans-serif,system-ui,sans-serif] text-[#0c0c46]">
      <header className="flex items-center gap-[18px]">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-[#dcd6fb] text-[#3411d0]">
          <Bell size={27} strokeWidth={2.2} />
        </div>
        <div>
          <h1 className="text-2xl font-bold leading-8 tracking-[-0.01em]">Notifications</h1>
          <p className="text-sm text-[#434a75]">Stay updated with all the latest activities and important updates.</p>
        </div>
      </header>

      <div className="mt-[17px] flex flex-wrap items-center gap-2">
        {FILTERS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setFilter(key); setPage(1); }}
            className={`flex h-[33px] cursor-pointer items-center gap-1.5 rounded-full border px-[11px] text-[11.5px] font-semibold whitespace-nowrap transition-colors ${
              filter === key
                ? "border-[#3a12d6] bg-[#3a12d6] text-white"
                : "border-[#e1e0f2] bg-[#efeefa] text-[#15174d] hover:bg-[#e6e4f8]"
            }`}
          >
            <Icon size={15} strokeWidth={2.2} />
            {label}
          </button>
        ))}
        <button
          onClick={() => setItems((list) => list.map((i) => ({ ...i, unread: false })))}
          className="ml-auto flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#5b3be6] px-3.5 text-xs font-semibold whitespace-nowrap text-[#3a12d6] hover:bg-[#ebe7ff]"
        >
          <CircleCheck size={16} strokeWidth={2.2} />
          Mark all as read
        </button>
      </div>

      <section className="mt-[18px] rounded-2xl border border-[#e4e3f3] bg-white pb-[3px]">
        <ul>
          {visible.map((item, index) => {
            const { icon: Icon, color } = TYPES[item.type];
            return (
              <li key={item.id} className="mx-4 border-b border-[#e8e7f4]">
                <button
                  onClick={() => markRead(item.id)}
                  className={`flex w-full cursor-pointer items-center py-3 text-left sm:py-0 ${ROW_HEIGHTS[index]}`}
                >
                  <span className="flex w-[30px] shrink-0 justify-center">
                    {item.unread && <span className="size-[9px] rounded-full bg-[#4a22e0]" />}
                  </span>
                  <span className={`mr-[19px] grid size-11 shrink-0 place-items-center rounded-full ${color}`}>
                    <Icon size={22} strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-bold leading-5">{item.title}</span>
                    <span className="block text-[13px] leading-5 text-[#333a68]">{item.text}</span>
                  </span>
                  <span className="mx-3 shrink-0 text-xs text-[#4a5080] sm:mr-[14px]">{item.time}</span>
                  <span className="-mr-[3px] grid size-[27px] shrink-0 place-items-center rounded-full border border-[#e4e3f3]">
                    <ChevronRight size={15} strokeWidth={2.4} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {visible.length === 0 && (
          <p className="py-10 text-center text-sm text-[#4a5080]">No notifications here yet.</p>
        )}

        <nav className="flex h-[46px] items-center justify-center gap-3">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`size-[30px] cursor-pointer rounded-lg text-xs font-bold ${
                page === p ? "bg-[#3a12d6] text-white" : "bg-[#f7f6fd]"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            aria-label="Next page"
            disabled={page === pages}
            onClick={() => setPage(page + 1)}
            className="grid size-[30px] cursor-pointer place-items-center rounded-full border border-[#e4e3f3] disabled:cursor-default disabled:opacity-40"
          >
            <ChevronRight size={15} strokeWidth={2.4} />
          </button>
        </nav>
      </section>
    </div>
  );
}