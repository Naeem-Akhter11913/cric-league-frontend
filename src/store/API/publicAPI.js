import axiosInstance from '../../api/axiosInstance';

// NO login needed. Only LIVE and FINISHED matches exist here.
// Same shape as the organizer's scoring API, so the live-score view can use either.
export const publicSource = {
  // { data: { items: [...] } }  with live + recently finished matches
  list: async () => {
    const [live, done] = await Promise.all([
      axiosInstance.get('/public/scores', { params: { status: 'live', limit: 50 } }),
      axiosInstance.get('/public/scores', { params: { status: 'completed', limit: 20 } }),
    ]);
    return { data: { items: [...(live.data.data.items || []), ...(done.data.data.items || [])] } };
  },
  // { data: { match, innings, current, commentary, xi, ... } }
  match: (id) => axiosInstance.get(`/public/scores/${id}`).then((r) => r.data),
};