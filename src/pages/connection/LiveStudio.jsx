import React, { useState } from 'react';

const PLAYER_PRESETS = {
  virat: {
    id: 'virat',
    label: 'Virat Sharma (India)',
    name: 'Virat Sharma',
    role: 'Top-order Batsman',
    jersey: '18',
    runs: '74*',
    balls: '52',
    fours: '8',
    sixes: '3',
    strikeRate: '142.3',
    bowling: '0/18',
    matchLabel: 'IND vs AUS · 1st T20I',
  },
  rohit: {
    id: 'rohit',
    label: 'Rohit Verma (India)',
    name: 'Rohit Verma',
    role: 'Opening Batsman',
    jersey: '45',
    runs: '48',
    balls: '29',
    fours: '6',
    sixes: '2',
    strikeRate: '165.5',
    bowling: '-',
    matchLabel: 'IND vs AUS · 1st T20I',
  },
  bumrah: {
    id: 'bumrah',
    label: 'Jasprit Rao (India)',
    name: 'Jasprit Rao',
    role: 'Right-arm Fast Bowler',
    jersey: '93',
    runs: '4*',
    balls: '3',
    fours: '1',
    sixes: '0',
    strikeRate: '133.3',
    bowling: '3/19',
    matchLabel: 'IND vs AUS · 1st T20I',
  },
};

export default function LiveStudio({ activePageName = 'Cricket Live Broadcasts' }) {
  const [selectedPreset, setSelectedPreset] = useState('virat');
  const [draftPlayer, setDraftPlayer] = useState(PLAYER_PRESETS.virat);
  const [livePlayer, setLivePlayer] = useState(PLAYER_PRESETS.virat);

  const [showOverlay, setShowOverlay] = useState(true);
  const [overlayMode, setOverlayMode] = useState('lower-third'); // 'lower-third' | 'scoreboard' | 'banner'
  const [statusMessage, setStatusMessage] = useState('');

  const [serverUrl] = useState('rtmps://live-api-s.facebook.com:443/rtmp/');
  const [streamKey, setStreamKey] = useState('FB-LIVE-9842-CRICKET-KEY');
  const [copiedKey, setCopiedKey] = useState(false);

  const handlePresetChange = (e) => {
    const key = e.target.value;
    setSelectedPreset(key);
    setDraftPlayer(PLAYER_PRESETS[key]);
  };

  const handleFieldChange = (field, value) => {
    setDraftPlayer((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyToStream = (e) => {
    e.preventDefault();
    setLivePlayer(draftPlayer);
    setShowOverlay(true);
    setStatusMessage('Overlay updated on live preview');
    setTimeout(() => setStatusMessage(''), 2500);
  };

  const handleSwapPlayer = () => {
    const keys = Object.keys(PLAYER_PRESETS);
    const nextKey = keys[(keys.indexOf(selectedPreset) + 1) % keys.length];
    const nextPlayer = PLAYER_PRESETS[nextKey];
    setSelectedPreset(nextKey);
    setDraftPlayer(nextPlayer);
    setLivePlayer(nextPlayer);
  };

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(streamKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setCopiedKey(false);
    }
  };

  const handleRegenerateKey = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    setStreamKey(`FB-LIVE-${randomSuffix}-CRICKET-KEY`);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Monitor & Controls */}
      <div className="space-y-4 lg:col-span-7">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Live Video Monitor & Preview
              </h2>
              <p className="text-xs text-slate-500">
                Streaming target: {activePageName}
              </p>
            </div>
            {statusMessage && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                {statusMessage}
              </span>
            )}
          </div>

          {/* Simulated Broadcast Canvas */}
          <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-xl bg-slate-950">
            <img
              src="https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80"
              alt="Cricket live feed preview"
              className="h-full w-full object-cover opacity-80"
            />

            {/* Top Badges */}
            <div className="absolute left-3 top-3 flex items-center gap-2">
              <span className="rounded bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-sm">
                OVERLAY PREVIEW
              </span>
              <span className="rounded bg-blue-600/90 px-2.5 py-1 text-[11px] font-medium text-white">
                {livePlayer.matchLabel}
              </span>
            </div>

            {/* Bottom Cricket Lower-Third Overlay */}
            {showOverlay && overlayMode === 'lower-third' && (
              <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-stretch overflow-hidden rounded-lg border border-white/20 bg-slate-950/90 text-white shadow-lg backdrop-blur-md">
                <div className="flex items-center gap-2.5 bg-blue-600 px-3.5 py-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                    #{livePlayer.jersey}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-bold">{livePlayer.name}</p>
                    <p className="text-[11px] text-blue-100">{livePlayer.role}</p>
                  </div>
                </div>

                <div className="flex flex-1 flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-slate-400">SCORE </span>
                      <span className="text-sm font-bold text-amber-300">
                        {livePlayer.runs}
                      </span>
                      <span className="text-slate-300"> ({livePlayer.balls}b)</span>
                    </div>
                    <div>
                      <span className="text-slate-400">4s/6s </span>
                      <span className="font-semibold">
                        {livePlayer.fours}/{livePlayer.sixes}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">SR </span>
                      <span className="font-semibold">{livePlayer.strikeRate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">BOWL </span>
                      <span className="font-semibold">{livePlayer.bowling}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {showOverlay && overlayMode === 'scoreboard' && (
              <div className="absolute bottom-3 left-3 rounded-lg border border-white/20 bg-slate-950/90 px-4 py-2 text-xs text-white shadow-lg">
                <span className="font-bold text-amber-300">{livePlayer.name}</span> ·{' '}
                {livePlayer.runs} ({livePlayer.balls}) · SR {livePlayer.strikeRate}
              </div>
            )}

            {showOverlay && overlayMode === 'banner' && (
              <div className="absolute inset-x-3 bottom-3 rounded-lg bg-blue-700/95 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg">
                {livePlayer.matchLabel} — Spotlight: {livePlayer.name} ({livePlayer.role})
              </div>
            )}
          </div>

          {/* Preview Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowOverlay((prev) => !prev)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {showOverlay ? 'Hide Overlay' : 'Show Overlay'}
              </button>
              <button
                type="button"
                onClick={handleSwapPlayer}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Swap Player
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {[
                { id: 'lower-third', label: 'Lower-Third' },
                { id: 'scoreboard', label: 'Scoreboard' },
                { id: 'banner', label: 'Match Banner' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setOverlayMode(mode.id);
                    setShowOverlay(true);
                  }}
                  className={`rounded-full px-3 py-1 font-medium transition ${
                    overlayMode === mode.id && showOverlay
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Player Info Editor + RTMP Setup */}
      <div className="space-y-6 lg:col-span-5">
        <form
          onSubmit={handleApplyToStream}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Cricket Player Info Editor
          </h2>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Select Player Profile
              </label>
              <select
                value={selectedPreset}
                onChange={handlePresetChange}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {Object.values(PLAYER_PRESETS).map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Player Name
                </label>
                <input
                  type="text"
                  value={draftPlayer.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Jersey #
                </label>
                <input
                  type="text"
                  value={draftPlayer.jersey}
                  onChange={(e) => handleFieldChange('jersey', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600">Role</label>
              <input
                type="text"
                value={draftPlayer.role}
                onChange={(e) => handleFieldChange('role', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Runs</label>
                <input
                  type="text"
                  value={draftPlayer.runs}
                  onChange={(e) => handleFieldChange('runs', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Balls</label>
                <input
                  type="text"
                  value={draftPlayer.balls}
                  onChange={(e) => handleFieldChange('balls', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Strike Rate
                </label>
                <input
                  type="text"
                  value={draftPlayer.strikeRate}
                  onChange={(e) => handleFieldChange('strikeRate', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">4s</label>
                <input
                  type="text"
                  value={draftPlayer.fours}
                  onChange={(e) => handleFieldChange('fours', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">6s</label>
                <input
                  type="text"
                  value={draftPlayer.sixes}
                  onChange={(e) => handleFieldChange('sixes', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Bowling
                </label>
                <input
                  type="text"
                  value={draftPlayer.bowling}
                  onChange={(e) => handleFieldChange('bowling', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#1877F2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166FE5]"
            >
              Apply to Live Stream
            </button>
          </div>
        </form>

        {/* Facebook Live RTMPS Connection */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Facebook Live RTMPS Connection
          </h2>

          <div className="mt-3 space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Server URL
              </label>
              <input
                type="text"
                readOnly
                value={serverUrl}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600">
                  Stream Key
                </label>
                <button
                  type="button"
                  onClick={handleRegenerateKey}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  Regenerate
                </button>
              </div>
              <div className="mt-1 flex gap-2">
                <input
                  type="password"
                  readOnly
                  value={streamKey}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700"
                />
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copiedKey ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}