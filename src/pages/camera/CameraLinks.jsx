import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import { fetchMatchesRequest } from '../../store/API/matchAPI';

// the address other phones can open; set VITE_PUBLIC_URL once the app is deployed
const SITE = import.meta.env.VITE_PUBLIC_URL || window.location.origin;

function MatchRow({ m }) {
    const [url, setUrl] = useState('');
    const [busy, setBusy] = useState(false);

    const getLink = async (reset) => {
        setBusy(true);
        try {
            const res = await axiosInstance.post(`/matches/${m._id}/camera-link`, { reset });
            const link = `${SITE}/camera/${res.data.data.token}`;
            setUrl(link);
            try {
                await navigator.clipboard.writeText(link);
                toast.success(reset ? 'New link copied. The old one no longer works.' : 'Link copied');
            } catch {
                toast('Select the link below and copy it');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not create the link');
        } finally {
            setBusy(false);
        }
    };

    return (
        <li className="rounded-lg bg-slate-800 p-4">
            <p className="font-medium">{m.teamA?.name} vs {m.teamB?.name}</p>
            <p className="text-sm text-slate-400">
                {['live', 'innings_break'].includes(m.status) ? 'Live now' : new Date(m.scheduledAt).toLocaleString()}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" disabled={busy} onClick={() => getLink(false)}
                    className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold disabled:opacity-50">Copy camera link</button>
                {url && <button type="button" disabled={busy} onClick={() => getLink(true)} className="text-sm underline">Make a new link</button>}
            </div>
            {url && <a href={url} target="_blank" rel="noreferrer" className="mt-2 block break-all text-xs text-slate-300 select-all">{url}</a>}
        </li>
    );
}

export default function CameraLinks() {
    const [items, setItems] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all(['live', 'upcoming'].map((status) => fetchMatchesRequest({ status, limit: 20 })))
            .then((results) => setItems(results.flatMap((r) => r.data.items)))
            .catch((err) => setError(err.response?.data?.message || 'Could not load your matches'));
    }, []);

    return (
        <div className="min-h-dvh bg-slate-900 text-white p-4">
            <Link to="/dashboard" className="text-sm underline">Dashboard</Link>
            <h1 className="my-4 text-xl font-semibold">Camera links</h1>
            {error && <p role="alert" className="text-amber-300">{error}</p>}
            {!error && !items && <p>Loading...</p>}
            {items?.length === 0 && <p>No live or upcoming matches. Schedule one in Matches first.</p>}
            <ul className="space-y-3">{items?.map((m) => <MatchRow key={m._id} m={m} />)}</ul>
        </div>
    );
}
