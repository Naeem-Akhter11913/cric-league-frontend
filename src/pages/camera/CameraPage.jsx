import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { drawFrame, WIDTH, HEIGHT } from './drawOverlay';
import useLiveMatch from './useLiveMatch';
import usePublisher from './usePublisher';
import { findEffect } from './effects';
import useRemoteControl from './useRemoteControl';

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
    const attemptRef = useRef(0);
    const [camError, setCamError] = useState('');
    const { live, error, connected } = useLiveMatch(token);

    const effectRef = useRef({ count: null, effect: null, at: 0 });
    const publisher = usePublisher(token, canvasRef, streamRef);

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
        attemptRef.current++;
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setOn(false);
    }, []);

    const startCamera = useCallback(async () => {
        const attempt = ++attemptRef.current;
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
            if (attempt !== attemptRef.current) return stream.getTracks().forEach((t) => t.stop());
            streamRef.current = stream;
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            if (attempt === attemptRef.current) setOn(true);
        } catch (err) {
            if (attempt === attemptRef.current) setCamError(cameraError(err));
        }
    }, []);

    // no buttons for the camera person: open the link, allow the camera, and it runs
    useEffect(() => {
        startCamera();
        return stopCamera;
    }, [startCamera, stopCamera]);

    const { start: send, stop: stopSending } = publisher;
    useEffect(() => {
        if (!on) return undefined;
        send();
        return stopSending;
    }, [on, send, stopSending]);

    // Studio's commands
    const facingRef = useRef('environment');
    const [facing, setFacing] = useState('environment');
    const [muted, setMutedState] = useState(false);

    const flip = async () => {
        const stream = streamRef.current;
        if (!stream) return;
        const next = facingRef.current === 'environment' ? 'user' : 'environment';
        stream.getVideoTracks().forEach((t) => { t.stop(); stream.removeTrack(t); });
        const open = (mode) => navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: mode }, width: { ideal: WIDTH }, height: { ideal: HEIGHT } },
        });
        try {
            let fresh;
            try {
                fresh = await open(next);
                facingRef.current = next;
                setFacing(next);
            } catch {
                fresh = await open(facingRef.current); // no other camera: go back
            }
            if (streamRef.current !== stream) return fresh.getTracks().forEach((t) => t.stop());
            stream.addTrack(fresh.getVideoTracks()[0]);
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
        } catch (err) {
            setCamError(cameraError(err));
        }
    };

    const control = useRemoteControl(token, { cameraOn: on, muted, facing }, (action) => {
        if (action === 'start' && !streamRef.current) startCamera();
        if (action === 'stop') { publisher.stop(); stopCamera(); }
        if (action === 'mute' || action === 'unmute') {
            setMutedState(action === 'mute');
            publisher.setMuted(action === 'mute');
        }
        if (action === 'flip') flip();
    });

    const retry = () => {
        publisher.stop();
        stopCamera();
        startCamera();
    };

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
        if (!navigator.wakeLock) return undefined; // stays awake even when Studio has stopped the camera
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
    }, []);

    const onFacebook = publisher.stats?.facebook?.state === 'live';
    const failed = (!on && camError) || (on && publisher.status === 'off' && publisher.error);
    const message = control.error || camError || publisher.error || error;
    let status = 'Starting camera';
    if (!on && !camError) status = 'Camera off';
    if (on) status = publisher.status === 'sending' ? 'Camera connected' : 'Connecting';

    return (
        <div className="h-dvh bg-black text-white flex items-center justify-center overflow-hidden relative">
            <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="w-full h-full object-contain" />
            <video ref={videoRef} muted playsInline className="absolute w-px h-px opacity-0 pointer-events-none" />

            <p className="absolute top-2 right-2 rounded bg-black/70 px-3 py-1 text-xs" aria-live="polite">
                {onFacebook ? 'LIVE' : status}{connected ? '' : ', score offline'}
            </p>

            {(message || failed) && (
                <div role="alert" className="absolute top-12 inset-x-4 rounded-lg bg-black/80 p-3 text-center text-sm text-amber-300">
                    {message}
                    {failed && <button type="button" onClick={retry} className="ml-3 underline text-white">Try again</button>}
                </div>
            )}
        </div>
    );
}

export default function CameraPage() {
    const { token } = useParams();
    return <Camera key={token} token={token} />;
}
