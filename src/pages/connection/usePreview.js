import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Device } from 'mediasoup-client';
import axiosInstance, { getAccessToken } from '../../api/axiosInstance';

const SOCKET_URL = new URL(axiosInstance.defaults.baseURL, window.location.origin).origin;

// Plays the camera of a match in a <video>. producerId changes when the camera (re)starts.
export default function usePreview(matchId, producerId) {
    const videoRef = useRef(null);

    useEffect(() => {
        if (!producerId) return undefined;
        const video = videoRef.current;
        const socket = io(SOCKET_URL, { forceNew: true });
        let transport;
        let closed = false;
        const ask = async (event, payload) => {
            const res = await socket.timeout(10000).emitWithAck(event, payload);
            if (res.error) throw new Error(res.error);
            return res.data;
        };

        socket.on('connect', async () => {
            try {
                transport?.close();
                const { rtpCapabilities } = await ask('studio:join', { accessToken: getAccessToken(), id: matchId });
                const device = new Device();
                await device.load({ routerRtpCapabilities: rtpCapabilities });
                const params = await ask('studio:transport', {});
                if (closed) return;
                transport = device.createRecvTransport(params);
                transport.on('connect', ({ dtlsParameters }, done, failed) =>
                    ask('studio:connect', { dtlsParameters }).then(done, failed));
                const stream = new MediaStream();
                for (const info of await ask('studio:consume', { rtpCapabilities: device.recvRtpCapabilities })) {
                    const consumer = await transport.consume(info);
                    stream.addTrack(consumer.track);
                }
                if (closed) return;
                video.srcObject = stream;
                await video.play();
            } catch (err) {
                console.warn('Preview failed:', err.message);
            }
        });

        return () => {
            closed = true;
            transport?.close();
            socket.disconnect();
            video.srcObject = null;
        };
    }, [matchId, producerId]);

    return videoRef;
}
