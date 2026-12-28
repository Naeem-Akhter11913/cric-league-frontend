import React, { useState } from 'react';

const INITIAL_BROADCASTS = [
  {
    id: 'LIVE-88210',
    title: 'IND vs AUS · 1st T20I',
    status: 'LIVE',
    duration: '01:24:42',
    viewers: 3412,
    totalViews: '18.2K',
    likes: '1.8K',
    shares: '342',
    quality: 'Good (1080p60 · 6.2 Mbps)',
    player: {
      jersey: '18',
      name: 'Virat Sharma',
      role: 'Top-order Batsman',
      runs: '74*',
      balls: '52',
      strikeRate: '142.3',
    },
    comments: [
      {
        id: 'lc-1',
        user: 'Rohit Mehta',
        time: '2s ago',
        text: 'What a masterclass inning! Sharma is unstoppable tonight.',
        reply: null,
      },
      {
        id: 'lc-2',
        user: "Chris D'Souza",
        time: '15s ago',
        text: 'Can we see the current bowler stats in the overlay?',
        reply: 'Coming up right now! Updating overlay to show bowling figures.',
      },
      {
        id: 'lc-3',
        user: 'Sarah Abraham',
        time: '2m ago',
        text: 'Stream quality looks superb! Great graphics!',
        reply: null,
      },
    ],
  },
  {
    id: 'LIVE-88104',
    title: 'Pre-Match Toss & Pitch Report',
    status: 'ENDED',
    duration: '00:28:15',
    viewers: 0,
    totalViews: '9.4K',
    likes: '620',
    shares: '74',
    quality: 'Archived',
    player: {
      jersey: '45',
      name: 'Rohit Verma',
      role: 'Opening Batsman',
      runs: '0',
      balls: '0',
      strikeRate: '0.0',
    },
    comments: [
      {
        id: 'lc-4',
        user: 'Amit Patel',
        time: '3h ago',
        text: 'Pitch looks dry, batting first is the right call.',
        reply: 'Agreed, dew will play a factor later.',
      },
    ],
  },
];

const QUICK_REPLIES = [
  'Thanks!',
  'Stay tuned!',
  'Live stats updated',
  'What a shot!',
];

export default function LiveBroadcasts({ activePageName = 'Cricket Live Broadcasts' }) {
  const [broadcasts, setBroadcasts] = useState(INITIAL_BROADCASTS);
  const [activeId, setActiveId] = useState(INITIAL_BROADCASTS[0].id);

  const [lowerThirdOn, setLowerThirdOn] = useState(true);
  const [scoreboardOn, setScoreboardOn] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});

  const activeBroadcast = broadcasts.find((b) => b.id === activeId) || null;

  const handleEndStream = (id) => {
    setBroadcasts((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: 'ENDED', viewers: 0, quality: 'Archived' } : b
      )
    );
  };

  const handleDeleteBroadcast = (id) => {
    const remaining = broadcasts.filter((b) => b.id !== id);
    setBroadcasts(remaining);
    if (activeId === id) {
      setActiveId(remaining[0]?.id || null);
    }
  };

  const handleSendChatReply = (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || !activeBroadcast) return;

    const newComment = {
      id: `lc-${Date.now()}`,
      user: activePageName,
      time: 'Just now',
      text,
      reply: null,
    };

    setBroadcasts((prev) =>
      prev.map((b) =>
        b.id === activeBroadcast.id
          ? { ...b, comments: [newComment, ...b.comments] }
          : b
      )
    );
    setChatInput('');
  };

  const handleInlineReply = (commentId) => {
    const text = (replyDrafts[commentId] || '').trim();
    if (!text || !activeBroadcast) return;

    setBroadcasts((prev) =>
      prev.map((b) =>
        b.id !== activeBroadcast.id
          ? b
          : {
              ...b,
              comments: b.comments.map((c) =>
                c.id === commentId ? { ...c, reply: text } : c
              ),
            }
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
  };

  const handleDeleteComment = (commentId) => {
    if (!activeBroadcast) return;
    setBroadcasts((prev) =>
      prev.map((b) =>
        b.id !== activeBroadcast.id
          ? b
          : { ...b, comments: b.comments.filter((c) => c.id !== commentId) }
      )
    );
  };

  if (!activeBroadcast) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <h3 className="text-sm font-semibold text-slate-900">No Broadcasts Found</h3>
        <p className="mt-1 text-sm text-slate-500">
          Start a stream from the Live Studio tab to monitor it here.
        </p>
      </div>
    );
  }

  const isLive = activeBroadcast.status === 'LIVE';

  return (
    <div className="space-y-6">
      {/* Broadcast Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {broadcasts.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveId(b.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                b.id === activeBroadcast.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  b.status === 'LIVE' ? 'bg-red-500' : 'bg-slate-400'
                }`}
              />
              {b.title} ({b.id})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {isLive && (
            <button
              type="button"
              onClick={() => handleEndStream(activeBroadcast.id)}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-red-700"
            >
              End Live Stream
            </button>
          )}
          <button
            type="button"
            onClick={() => handleDeleteBroadcast(activeBroadcast.id)}
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            Delete Broadcast
          </button>
        </div>
      </div>

      {/* Main Control Room Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Player & Metrics */}
        <div className="space-y-4 lg:col-span-7">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-bold ${
                    isLive
                      ? 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLive ? 'bg-red-600' : 'bg-slate-400'
                    }`}
                  />
                  {activeBroadcast.status}
                </span>
                <span className="font-medium">{activeBroadcast.duration}</span>
                <span>•</span>
                <span>{activeBroadcast.viewers.toLocaleString()} Viewers</span>
              </div>
              <span className="font-medium text-emerald-700">
                {activeBroadcast.quality}
              </span>
            </div>

            {/* Video Feed */}
            <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-xl bg-slate-950">
              <img
                src="https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80"
                alt="Active broadcast player"
                className="h-full w-full object-cover opacity-85"
              />

              {scoreboardOn && (
                <div className="absolute left-3 top-3 rounded-lg border border-white/20 bg-slate-950/90 px-3 py-1.5 text-xs font-semibold text-white">
                  {activeBroadcast.title} · {activeBroadcast.viewers.toLocaleString()} watching
                </div>
              )}

              {lowerThirdOn && (
                <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/20 bg-slate-950/90 px-4 py-2.5 text-white shadow-lg backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold">
                      #{activeBroadcast.player.jersey}
                    </span>
                    <div>
                      <p className="text-sm font-bold leading-tight">
                        {activeBroadcast.player.name}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        {activeBroadcast.player.role}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-400">SCORE </span>
                    <span className="text-sm font-bold text-amber-300">
                      {activeBroadcast.player.runs}
                    </span>
                    <span className="text-slate-300">
                      {' '}
                      ({activeBroadcast.player.balls}b) · SR{' '}
                      {activeBroadcast.player.strikeRate}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Overlay Toggles */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLowerThirdOn((prev) => !prev)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  lowerThirdOn
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700'
                }`}
              >
                Lower-Third: {lowerThirdOn ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() => setScoreboardOn((prev) => !prev)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  scoreboardOn
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700'
                }`}
              >
                Scoreboard: {scoreboardOn ? 'On' : 'Off'}
              </button>
            </div>

            {/* Summary Metrics */}
            <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <span>
                Total Views: <strong className="text-slate-900">{activeBroadcast.totalViews}</strong>
              </span>
              <span>
                Likes: <strong className="text-slate-900">{activeBroadcast.likes}</strong>
              </span>
              <span>
                Shares: <strong className="text-slate-900">{activeBroadcast.shares}</strong>
              </span>
              <span>
                Comments:{' '}
                <strong className="text-slate-900">{activeBroadcast.comments.length}</strong>
              </span>
            </div>
          </section>
        </div>

        {/* Right: Live Facebook Chat */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Live Facebook Chat ({activeBroadcast.comments.length})
            </h2>
            <span className="text-xs text-slate-400">{activePageName}</span>
          </div>

          <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 max-h-[420px]">
            {activeBroadcast.comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">
                    {comment.user}
                  </span>
                  <span className="text-[11px] text-slate-400">{comment.time}</span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{comment.text}</p>

                {comment.reply && (
                  <div className="mt-2 rounded border-l-2 border-blue-500 bg-white px-2.5 py-1.5 text-[11px] text-slate-700">
                    <span className="font-semibold text-blue-700">Page Reply: </span>
                    {comment.reply}
                  </div>
                )}

                <div className="mt-2.5 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={replyDrafts[comment.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [comment.id]: e.target.value,
                      }))
                    }
                    placeholder="Reply..."
                    className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleInlineReply(comment.id)}
                    className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                  >
                    Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(comment.id)}
                    className="rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Post Live Update Box */}
          <form onSubmit={handleSendChatReply} className="mt-4 border-t border-slate-100 pt-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Reply live as ${activePageName}...`}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#1877F2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166FE5]"
              >
                Reply Live
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setChatInput(chip)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                >
                  {chip}
                </button>
              ))}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}