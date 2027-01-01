import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import MatchPicker from './MatchPicker';
import { getCameraLink, errorText } from './studio';

function LinkBox({ matchId, search }) {
    const [url, setUrl] = useState('');
    const [busy, setBusy] = useState(false);

    const make = async (reset) => {
        if (reset && !window.confirm('The current camera will be disconnected and Facebook live will end. Make a new link?')) return;
        setBusy(true);
        try {
            const link = await getCameraLink(matchId, reset);
            setUrl(link);
            try {
                await navigator.clipboard.writeText(link);
                toast.success('Camera link copied');
            } catch {
                toast('Select the link and copy it');
            }
        } catch (err) {
            toast.error(errorText(err, 'Could not create the link'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-3">Send this link to the cameraman. No login is needed to open it.</p>
            <div className="flex flex-wrap items-center gap-3">
                <button type="button" disabled={busy} onClick={() => make(false)}
                    className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Copy camera link</button>
                <button type="button" disabled={busy} onClick={() => make(true)} className="text-sm text-gray-500 underline">New link</button>
                <Link to={`/dashboard/studio${search}`} className="text-sm text-[#4F46E5] underline">Open Studio</Link>
            </div>
            {url && <p className="mt-3 break-all select-all text-xs text-gray-500">{url}</p>}
        </div>
    );
}

export default function CameraLink() {
    const [query] = useSearchParams();
    const matchId = query.get('match');
    return (
        <div className="space-y-4 p-4 md:p-6">
            <h1 className="text-2xl font-bold text-gray-900">Camera Link</h1>
            <MatchPicker />
            {matchId && <LinkBox key={matchId} matchId={matchId} search={`?${query}`} />}
        </div>
    );
}
