// // Spots a new FOUR / SIX / WICKET in the live data, so the overlay can animate it.
// export const EFFECT_MS = 3500;
// const TITLES = { four: 'FOUR', six: 'SIX', wicket: 'WICKET' };

// export function findEffect(previousCount, live) {
//     const balls = (live.commentary || []).filter((c) => c.ball !== undefined);
//     const added = balls.length - previousCount;
//     const last = balls[balls.length - 1];
//     // nothing on first load, after an undo, or when catching up after a long disconnect
//     const fresh = previousCount !== null && added > 0 && added <= 2 && TITLES[last.kind];
//     return {
//         count: balls.length,
//         effect: fresh
//             ? { kind: last.kind, title: TITLES[last.kind], detail: (last.kind === 'wicket' && last.sub) || last.batter }
//             : null,
//     };
// }


import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { drawFrame, WIDTH, HEIGHT } from './drawOverlay';
import useLiveMatch from './useLiveMatch';
import usePublisher from './usePublisher';
import { findEffect } from './effects';

const cameraError = (err) => {
    if (!navigator.mediaDevices) return 'The camera only works over HTTPS. Open this page with https://';
    if (err?.name === 'NotAllowedError') return 'Camera permission is blocked. Allow it in the browser settings, then try again.';
    return 'Could not open the camera. Close other apps that are using it, then try again.';
};

const FACEBOOK_TEXT = { starting: 'Facebook: connecting', live: 'Facebook: video is being sent', error: 'Facebook: failed' };

function Camera({ token }) {
    const canvasRef = useRef(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const liveRef = useRef(null);
    const [on, setOn] = useState(false);
    const [camError, setCamError] = useState('');
    const { live, error, connected } = useLiveMatch(token);

    const effectRef = useRef({ count: null, effect: null, at: 0 });
    const publisher = usePublisher(token, canvasRef, streamRef);

    const facebook = publisher.stats?.facebook || { state: 'off' };
    const onFacebook = ['starting', 'live'].includes(facebook.state);

    useEffect(() => {
        liveRef.current = live;
        if (!live) return;
        const prev = effectRef.current;
        const next = findEffect(prev.count, live);
        effectRef.current = next.effect
            ? { ...next, at: performance.now() }
            : { ...prev, count: next.count };
    }, [live]);

    const stopCamera = useCallback(() => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setOn(false);
    }, []);

    const start = async () => {
        setCamError('');
        const video = { facingMode: { ideal: 'environment' }, width: { ideal: WIDTH }, height: { ideal: HEIGHT } };
        try {
            let stream;
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video, audio: true });
            } catch {
                stream = await navigator.mediaDevices.getUserMedia({ video }); // no microphone: picture only
                setCamError('Microphone not available. The stream will have no sound.');
            }
            streamRef.current = stream;
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            setOn(true);
        } catch (err) {
            stopCamera();
            setCamError(cameraError(err));
        }
    };

    useEffect(() => stopCamera, [stopCamera]); // leaving the page releases the camera

    // Draw ~30 frames a second. The clock runs in a worker because requestAnimationFrame stops
    // (and page timers slow to once a second) while the window is hidden behind another one.
    useEffect(() => {
        const ctx = canvasRef.current.getContext('2d');
        const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 33)'], { type: 'text/javascript' }));
        const clock = new Worker(url);
        clock.onmessage = () => {
            const { effect, at } = effectRef.current;
            drawFrame(ctx, videoRef.current, liveRef.current, effect, performance.now() - at);
        };
        return () => { clock.terminate(); URL.revokeObjectURL(url); };
    }, []);

    // keep the screen awake while the camera is on (the lock is lost when the tab is hidden)
    useEffect(() => {
        if (!on || !navigator.wakeLock) return undefined;
        let lock;
        let done = false;
        const acquire = async () => {
            if (document.visibilityState !== 'visible') return;
            try {
                const next = await navigator.wakeLock.request('screen');
                if (done) next.release(); else lock = next;
            } catch { /* low battery mode: not critical */ }
        };
        acquire();
        document.addEventListener('visibilitychange', acquire);
        return () => { done = true; document.removeEventListener('visibilitychange', acquire); lock?.release(); };
    }, [on]);

    return (
        <div className="min-h-dvh bg-black text-white flex flex-col">
            <header className="flex items-center justify-between px-4 py-2 text-sm">
                <span>{live?.match ? `${live.match.teamA?.name} vs ${live.match.teamB?.name}` : 'Camera'}</span>
                <span>{connected ? 'Score connected' : 'Score reconnecting'}</span>
            </header>

            <div className="relative flex-1 flex items-center justify-center min-h-0">
                <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="w-full max-h-[80dvh] object-contain" />
                <video ref={videoRef} muted playsInline className="absolute w-px h-px opacity-0 pointer-events-none" />
            </div>

            {(camError || publisher.error || error) && (
                <p role="alert" className="px-4 py-2 text-sm text-amber-300">{camError || publisher.error || error}</p>
            )}
            {publisher.status !== 'off' && (
                <p className="px-4 py-1 text-sm" aria-live="polite">
                    {publisher.status === 'connecting' && 'Connecting to the server'}
                    {publisher.status === 'reconnecting' && 'Connection lost. Reconnecting'}
                    {publisher.status === 'sending' && (publisher.stats?.arriving
                        ? `Server is receiving video (${publisher.stats.videoKbps} kbps)${publisher.stats.audio ? ' and audio' : ', no audio'}`
                        : 'Connected. Waiting for the server to confirm video')}
                </p>
            )}
            <p className="px-4 text-xs text-slate-400 landscape:hidden">Turn your phone sideways for a full picture.</p>

            {publisher.status !== 'off' && FACEBOOK_TEXT[facebook.state] && (
                <p className="px-4 py-1 text-sm" aria-live="polite">
                    {FACEBOOK_TEXT[facebook.state]}{facebook.message ? `. ${facebook.message}` : ''}
                </p>
            )}

            <div className="p-4 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={on ? () => { publisher.stop(); stopCamera(); } : start}
                    className={`rounded-lg px-6 py-3 font-semibold ${on ? 'bg-slate-700' : 'bg-violet-600'}`}>
                    {on ? 'Stop camera' : 'Start camera'}
                </button>
                {on && (
                    <button type="button" onClick={publisher.status === 'off' ? publisher.start : publisher.stop}
                        className="rounded-lg bg-rose-600 px-6 py-3 font-semibold">
                        {publisher.status === 'off' ? 'Send video' : 'Stop sending'}
                    </button>
                )}
                {on && publisher.status === 'sending' && (
                    <button type="button" onClick={() => publisher.setFacebook(!onFacebook)}
                        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold">
                        {onFacebook ? 'End Facebook live' : 'Go live on Facebook'}
                    </button>
                )}
            </div>
        </div>
    );
}
 
export default function CameraPage() {
    const { token } = useParams();
    return <Camera key={token} token={token} />;
}