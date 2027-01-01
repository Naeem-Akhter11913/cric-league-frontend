import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Device } from 'mediasoup-client';
import axiosInstance from '../../api/axiosInstance';

const SOCKET_URL = new URL(axiosInstance.defaults.baseURL, window.location.origin).origin;
const clientId = Math.random().toString(36).slice(2); // lets the server recognise this phone when it reconnects

const ask = async (socket, event, payload) => {
    const res = await socket.timeout(10000).emitWithAck(event, payload);
    if (res.error) throw Object.assign(new Error(res.error), { fromServer: true });
    return res.data;
};

// Sends the canvas picture (video + score) and the microphone to the server over WebRTC.
// status: off | connecting | sending | reconnecting
export default function usePublisher(token, canvasRef, streamRef) {
    const [status, setStatus] = useState('off');
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');
    const session = useRef(null);
    const micRef = useRef(null);   // the microphone copy that is being sent
    const mutedRef = useRef(false);

    const setMuted = useCallback((muted) => {
        mutedRef.current = muted;
        if (micRef.current) micRef.current.enabled = !muted; // sends silence
    }, []);

    const stop = useCallback(() => {
        const s = session.current;
        if (!s) return;
        session.current = null;
        s.close();
        setStatus('off');
        setStats(null);
    }, []);

    const start = useCallback(() => {
        if (session.current) return;
        setError('');
        setStatus('connecting');

        const socket = io(SOCKET_URL, { forceNew: true });
        const picture = canvasRef.current.captureStream(30);
        let transport;
        let retry;
        let attempt = 0;
        let lastBytes = 0;

        const me = {
            close() {
                attempt++;
                clearTimeout(retry);
                transport?.close();
                picture.getTracks().forEach((t) => t.stop());
                if (socket.connected) socket.emit('cam:stop', {}, () => {});
                socket.disconnect();
            },
        };
        session.current = me;

        const fail = (message) => { setError(message); stop(); };

        const again = () => {
            if (session.current !== me) return;
            setStatus('reconnecting');
            clearTimeout(retry);
            retry = setTimeout(publish, 2000);
        };

        async function publish() {
            if (session.current !== me || !socket.connected) return; // 'connect' calls this again
            const mine = ++attempt;
            const stale = () => mine !== attempt || session.current !== me;
            try {
                transport?.close();
                const { rtpCapabilities } = await ask(socket, 'cam:join', { token, clientId });
                const device = new Device();
                await device.load({ routerRtpCapabilities: rtpCapabilities });
                const params = await ask(socket, 'cam:transport', {});
                if (stale()) return;

                const t = device.createSendTransport(params);
                transport = t;
                t.on('connect', ({ dtlsParameters }, done, failed) =>
                    ask(socket, 'cam:connect', { dtlsParameters }).then(done, failed));
                t.on('produce', ({ kind, rtpParameters }, done, failed) =>
                    ask(socket, 'cam:produce', { kind, rtpParameters }).then(done, failed));
                t.on('connectionstatechange', (state) => {
                    if (stale()) return;
                    if (state === 'connected') { setStatus('sending'); setError(''); }
                    if (state === 'failed') {
                        setError('Video cannot reach the server. Check the Wi-Fi, the PC firewall and MEDIA_ANNOUNCED_IP.');
                        again();
                    }
                });

                // clones, so that closing the connection does not switch off the camera or microphone
                await t.produce({
                    track: picture.getVideoTracks()[0].clone(),
                    encodings: [{ maxBitrate: 3_000_000 }],
                    codecOptions: { videoGoogleStartBitrate: 1000 },
                });
                const mic = streamRef.current?.getAudioTracks()[0];
                if (mic) {
                    micRef.current = mic.clone();
                    micRef.current.enabled = !mutedRef.current;
                    await t.produce({ track: micRef.current, disableTrackOnPause: false });
                }
            } catch (err) {
                if (stale()) return;
                if (/link no longer|already live/.test(err.message)) return fail(err.message);
                setError(err.fromServer ? err.message : 'Could not connect to the server. Trying again.');
                again();
            }
        }

        socket.on('connect', publish);
        socket.on('disconnect', () => {
            if (session.current !== me) return;
            attempt++;
            transport?.close();
            setStatus('reconnecting');
            if (!socket.active) socket.connect();
        });
        socket.on('cam:status', (s) => {
            setStats({ ...s, arriving: s.videoBytes > lastBytes });
            lastBytes = s.videoBytes;
        });
        socket.on('cam:stopped', fail);
    }, [token, canvasRef, streamRef, stop]);

    useEffect(() => stop, [stop]);

    return { status, stats, error, start, stop, setMuted };
}
