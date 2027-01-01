import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getList, errorText } from './studio';

function useOptions(name, params, ready) {
    const [items, setItems] = useState([]);
    const [error, setError] = useState('');
    const key = JSON.stringify(params);

    useEffect(() => {
        let active = true;
        setItems([]);
        setError('');
        if (ready) {
            getList(name, JSON.parse(key))
                .then((list) => active && setItems(list))
                .catch((err) => active && setError(errorText(err, 'Could not load the list')));
        }
        return () => { active = false; };
    }, [name, key, ready]);

    return { items, error };
}

function Select({ label, value, onChange, items, text, disabled }) {
    return (
        <label className="block text-sm font-medium text-gray-700">
            {label}
            <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 disabled:opacity-50">
                <option value="">Select</option>
                {items.map((item) => <option key={item._id} value={item._id}>{text(item)}</option>)}
            </select>
        </label>
    );
}

// Organization -> Tournament -> Match. The choice is kept in the address, so both pages can share it.
export default function MatchPicker() {
    const [query, setQuery] = useSearchParams();
    const org = query.get('org') || '';
    const tournament = query.get('tournament') || '';
    const match = query.get('match') || '';

    const orgs = useOptions('organizations', {}, true);
    const tournaments = useOptions('tournaments', { organizerId: org }, Boolean(org));
    const matches = useOptions('matches', { tournamentId: tournament }, Boolean(tournament));
    const error = orgs.error || tournaments.error || matches.error;

    const choose = (next) => setQuery(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="grid gap-3 md:grid-cols-3">
                <Select label="Organization" value={org} items={orgs.items}
                    text={(o) => `${o.name} (${o.email})`} onChange={(v) => choose({ org: v })} />
                <Select label="Tournament" value={tournament} items={tournaments.items} disabled={!org}
                    text={(t) => t.name} onChange={(v) => choose({ org, tournament: v })} />
                <Select label="Match (toss done)" value={match} items={matches.items} disabled={!tournament}
                    text={(m) => `${m.matchNumber ? `#${m.matchNumber} ` : ''}${m.teamA?.name} vs ${m.teamB?.name}`}
                    onChange={(v) => choose({ org, tournament, match: v })} />
            </div>
            {tournament && !matches.error && matches.items.length === 0 && (
                <p className="mt-2 text-sm text-gray-500">No match with a completed toss in this tournament.</p>
            )}
            {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
        </div>
    );
}
