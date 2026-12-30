import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import axiosInstance from '../../api/axiosInstance';

// same host as the API; in development the Vite proxy forwards /socket.io to the backend
const SOCKET_URL = new URL(axiosInstance.defaults.baseURL, window.location.origin).origin;

// Live score for a camera link: socket events refresh it at once, a 15s poll covers events the server does not send.
export default function useLiveMatch(token) {
    const [live, setLive] = useState(null);
    const [error, setError] = useState('');
    const [connected, setConnected] = useState(false);
    const latest = useRef(0);

    const load = useCallback(async () => {
        const request = ++latest.current;
        try {
            const res = await axiosInstance.get(`/public/camera/${token}`);
            if (request === latest.current) { setLive(res.data.data); setError(''); }
        } catch (err) {
            if (request !== latest.current) return;
            if (err.response?.status === 404) setLive(null); // link switched off: stop showing the score
            setError(err.response?.data?.message || 'Could not load the score');
        }
    }, [token]);

    useEffect(() => {
        load();
        const timer = setInterval(load, 15000);
        return () => clearInterval(timer);
    }, [load]);

    const matchId = live?.match?._id;
    useEffect(() => {
        if (!matchId) return undefined;
        const socket = io(SOCKET_URL);
        socket.on('connect', () => {
            setConnected(true);
            socket.emit('join_match_room', matchId); // joined again after every reconnect
            load();
        });
        socket.on('disconnect', () => setConnected(false));
        ['ball_scored', 'score_changed', 'innings_end', 'match_completed'].forEach((e) => socket.on(e, load));
        return () => { socket.disconnect(); setConnected(false); };
    }, [matchId, load]);

    return { live, error, connected };
}
