import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import axiosInstance from '../../api/axiosInstance';

const SOCKET_URL = new URL(axiosInstance.defaults.baseURL, window.location.origin).origin;
const clientId = Math.random().toString(36).slice(2);

// Lets Studio control this camera page, and tells Studio what the camera is doing.
export default function useRemoteControl(token, state, onCommand) {
    const [error, setError] = useState('');
    const socketRef = useRef(null);
    const latest = useRef({});
    latest.current = { state, onCommand };

    useEffect(() => {
        const socket = io(SOCKET_URL, { forceNew: true });
        socketRef.current = socket;
        let retry;
        const register = async () => {
            clearTimeout(retry);
            const res = await socket.timeout(10000).emitWithAck('cam:control', { token, clientId }).catch(() => null);
            if (res && !res.error) {
                setError('');
                socket.emit('cam:state', latest.current.state);
                return;
            }
            setError(res?.error || '');
            if (socket.connected) retry = setTimeout(register, 5000);
        };
        socket.on('connect', register);
        socket.on('cam:command', (action) => latest.current.onCommand(action));
        socket.on('cam:stopped', (message) => { setError(message); latest.current.onCommand('stop'); });
        return () => { clearTimeout(retry); socket.disconnect(); };
    }, [token]);

    const { cameraOn, muted, facing } = state;
    useEffect(() => {
        socketRef.current?.emit('cam:state', { cameraOn, muted, facing });
    }, [cameraOn, muted, facing]);

    return { error };
}
