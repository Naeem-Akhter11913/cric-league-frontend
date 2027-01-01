import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import MatchPicker from './MatchPicker';
import usePreview from './usePreview';
import { getStatus, sendCommand, setLive, errorText } from './studio';

const FACEBOOK = { off: 'Not live', starting: 'Connecting to Facebook', live: 'Sending to Facebook', error: 'Failed' };
const BUTTON = 'rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 disabled:opacity-40';

function Controls({ matchId, search }) {
    const [state, setState] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [streamKey, setStreamKey] = useState('');
    const [sound, setSound] = useState(false);

    const load = useCallback(async () => {
        try {
            setState(await getStatus(matchId));
            setError('');
        } catch (err) {
            setError(errorText(err, 'Cannot reach the server'));
        }
    }, [matchId]);

    useEffect(() => {
        load();
        const timer = setInterval(load, 3000);
        return () => clearInterval(timer);
    }, [load]);

    const run = async (action) => {
        setBusy(true);
        try {
            setState(await action());
        } catch (err) {
            toast.error(errorText(err, 'That did not work'));
        } finally {
            setBusy(false);
        }
    };

    const camera = state?.camera || {};
    const facebook = state?.facebook || { state: 'off' };
    const onAir = ['starting', 'live'].includes(facebook.state);
    const videoRef = usePreview(matchId, camera.producerId);
    const command = (action) => run(() => sendCommand(matchId, action));

    let cameraText = 'Link is not open on any phone';
    if (camera.open) cameraText = camera.cameraOn ? 'Starting' : 'Camera off';
    if (camera.connected) cameraText = `Connected (${camera.kbps} kbps${camera.audio ? '' : ', no sound'}${camera.muted ? ', muted' : ''})`;

    return (
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <div>
                <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
                    <video ref={videoRef} muted={!sound} autoPlay playsInline className="h-full w-full object-contain" />
                    {!camera.connected && <p className="absolute inset-0 flex items-center justify-center text-sm text-gray-300">Waiting for the camera</p>}
                </div>
                <button type="button" onClick={() => setSound(!sound)} className="mt-2 text-sm text-gray-500 underline">
                    {sound ? 'Turn preview sound off' : 'Listen to the preview'}
                </button>
            </div>

            <div className="space-y-4">
                <section className="bg-white border border-gray-200 rounded-xl p-4">
                    <h2 className="font-semibold text-gray-900">Camera</h2>
                    <p className="my-2 text-sm text-gray-600" aria-live="polite">{cameraText}</p>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={BUTTON} disabled={busy || !camera.open}
                            onClick={() => command(camera.cameraOn ? 'stop' : 'start')}>{camera.cameraOn ? 'Stop camera' : 'Start camera'}</button>
                        <button type="button" className={BUTTON} disabled={busy || !camera.open}
                            onClick={() => command(camera.muted ? 'unmute' : 'mute')}>{camera.muted ? 'Unmute mic' : 'Mute mic'}</button>
                        <button type="button" className={BUTTON} disabled={busy || !camera.cameraOn}
                            onClick={() => command('flip')}>Switch front / back</button>
                    </div>
                    <Link to={`/dashboard/camera-link${search}`} className="mt-3 inline-block text-sm text-[#4F46E5] underline">Camera link</Link>
                </section>

                <section className="bg-white border border-gray-200 rounded-xl p-4">
                    <h2 className="font-semibold text-gray-900">Facebook</h2>
                    <p className="my-2 text-sm text-gray-600" aria-live="polite">{FACEBOOK[facebook.state]}</p>
                    {(facebook.message || error) && <p role="alert" className="mb-2 text-sm text-rose-600">{facebook.message || error}</p>}
                    <label className="block text-sm text-gray-700">
                        Stream key for this match
                        <input type="password" autoComplete="off" value={streamKey} disabled={onAir}
                            onChange={(e) => setStreamKey(e.target.value)} placeholder="Empty = key from .env"
                            className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" />
                    </label>
                    <button type="button" disabled={busy || (!onAir && !camera.connected)}
                        onClick={() => run(() => setLive(matchId, !onAir, streamKey))}
                        className={`mt-3 w-full rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-40 ${onAir ? 'bg-rose-600' : 'bg-[#4F46E5]'}`}>
                        {onAir ? 'End Facebook live' : 'Go live on Facebook'}
                    </button>
                </section>
            </div>
        </div>
    );
}

export default function Studio() {
    const [query] = useSearchParams();
    const matchId = query.get('match');
    return (
        <div className="space-y-4 p-4 md:p-6">
            <h1 className="text-2xl font-bold text-gray-900">Studio</h1>
            <MatchPicker />
            {matchId && <Controls key={matchId} matchId={matchId} search={`?${query}`} />}
        </div>
    );
}
