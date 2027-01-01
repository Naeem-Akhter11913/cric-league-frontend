import axiosInstance from '../../api/axiosInstance';

// the address the cameraman's phone can open; set VITE_PUBLIC_URL once the app is deployed
const SITE = import.meta.env.VITE_PUBLIC_URL || window.location.origin;

const data = (res) => res.data.data;
export const getList = (name, params) => axiosInstance.get(`/broadcast/${name}`, { params }).then((r) => data(r).items);
export const getStatus = (id) => axiosInstance.get(`/broadcast/matches/${id}`).then(data);
export const sendCommand = (id, action) => axiosInstance.post(`/broadcast/matches/${id}/command`, { action }).then(data);
export const setLive = (id, live, streamKey) => axiosInstance.post(`/broadcast/matches/${id}/live`, { live, streamKey }).then(data);
export const getCameraLink = (id, reset) =>
    axiosInstance.post(`/broadcast/matches/${id}/camera-link`, { reset }).then((r) => `${SITE}/camera/${data(r).token}`);

export const errorText = (err, fallback) => err.response?.data?.message || fallback;
