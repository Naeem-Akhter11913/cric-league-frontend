import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { drawFrame, WIDTH, HEIGHT } from './drawOverlay';
import useLiveMatch from './useLiveMatch';

const cameraError = (err) => {
    if (!navigator.mediaDevices) return 'The camera only works over HTTPS. Open this page with https://';
    if (err?.name === 'NotAllowedError') return 'Camera permission is blocked. Allow it in the browser settings, then try again.';
    return 'Could not open the camera. Close other apps that are using it, then try again.';
};

function Camera({ token }) {
    const canvasRef = useRef(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const liveRef = useRef(null);
    const [on, setOn] = useState(false);
    const [camError, setCamError] = useState('');
    const { live, error, connected } = useLiveMatch(token);

    useEffect(() => { liveRef.current = live; }, [live]);

    const stop = useCallback(() => {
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
            stop();
            setCamError(cameraError(err));
        }
    };

    useEffect(() => stop, [stop]); // leaving the page releases the camera

    // draw ~30 frames a second
    useEffect(() => {
        const ctx = canvasRef.current.getContext('2d');
        let frame;
        let last = 0;
        const tick = (time) => {
            frame = requestAnimationFrame(tick);
            if (time - last < 32) return;
            last = time;
            drawFrame(ctx, videoRef.current, liveRef.current);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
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

            {(camError || error) && <p role="alert" className="px-4 py-2 text-sm text-amber-300">{camError || error}</p>}
            <p className="px-4 text-xs text-slate-400 landscape:hidden">Turn your phone sideways for a full picture.</p>

            <div className="p-4 flex justify-center">
                <button type="button" onClick={on ? stop : start}
                    className={`rounded-lg px-8 py-3 font-semibold ${on ? 'bg-rose-600' : 'bg-violet-600'}`}>
                    {on ? 'Stop camera' : 'Start camera'}
                </button>
            </div>
        </div>
    );
}

export default function CameraPage() {
    const { token } = useParams();
    return <Camera key={token} token={token} />;
}
