import { useState } from "react";


const MOCK_PAGES = [
    {
        id: '101',
        name: 'Cricket Live Broadcasts',
        followers: '113K Followers',
        verified: true,
        initials: 'CL',
        color: 'bg-blue-600',
    },
    {
        id: '102',
        name: 'Sports Central Live',
        followers: '3.2K Followers',
        verified: false,
        initials: 'SC',
        color: 'bg-emerald-600',
    },
    {
        id: '103',
        name: 'My Cricket Fan Page',
        followers: '1.8K Followers',
        verified: false,
        initials: 'MC',
        color: 'bg-indigo-600',
    },
];

const PERMISSIONS = [
    {
        title: 'Publish Photos & Posts',
        description: 'Create and share media posts',
    },
    {
        title: 'Read & Reply to Comments',
        description: 'Moderate comments and send replies',
    },
    {
        title: 'Delete Posts',
        description: 'Remove published posts directly from app',
    },
    {
        title: 'Go Live & Stream Video',
        description: 'Access Live Video API & RTMP',
    },
];
const FacebookAuthentication = ({isConnected, setIsConnected}) => {
     const [selectedPageId, setSelectedPageId] = useState('101');

    const handleSave = () => {
        setIsConnected(true);
        // Call your backend API to persist selectedPageId
        console.log('Saved active page ID:', selectedPageId);
    };

    const handleDisconnect = () => {
        setIsConnected(false);
        setSelectedPageId(null);
    };
    return (
        <div className="space-y-6">
            {/* Authentication Card */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900">
                    Facebook Authentication
                </h2>

                <button
                    type="button"
                    onClick={() => setIsConnected(true)}
                    className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#1877F2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166FE5] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                    </svg>
                    Continue with Facebook
                </button>

                {isConnected && (
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                                AM
                            </div>
                            <p className="text-sm text-slate-600">
                                Signed in as{' '}
                                <span className="font-semibold text-slate-900">Alex Mercer</span>
                                <span className="mx-1.5 text-slate-300">•</span>
                                alex.mercer@example.com
                            </p>
                        </div>

                        <button
                            type="button"
                            className="text-left text-sm font-medium text-blue-600 hover:text-blue-700 sm:text-right"
                        >
                            Switch Account
                        </button>
                    </div>
                )}

                {isConnected && (
                    <div className="mt-4">
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                            Token Status: Valid (Expires in 59 days)
                        </span>
                    </div>
                )}
            </section>

            {/* Select Active Facebook Page Card */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900">
                    Select Active Facebook Page
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Choose the primary page you want to manage with this app (select one):
                </p>

                <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200">
                    {MOCK_PAGES.map((page) => {
                        const isSelected = selectedPageId === page.id;
                        return (
                            <label
                                key={page.id}
                                className={`flex cursor-pointer items-center justify-between gap-4 p-4 transition-colors first:rounded-t-lg last:rounded-b-lg ${isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                                    }`}
                            >
                                <div className="flex items-center gap-3.5">
                                    <input
                                        type="radio"
                                        name="activePage"
                                        value={page.id}
                                        checked={isSelected}
                                        onChange={() => setSelectedPageId(page.id)}
                                        className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-600"
                                    />
                                    <div
                                        className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ${page.color}`}
                                    >
                                        {page.initials}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-sm font-semibold text-slate-900">
                                                {page.name}
                                            </span>
                                            {page.verified && (
                                                <svg
                                                    className="h-4 w-4 text-blue-500"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500">{page.followers}</p>
                                    </div>
                                </div>

                                {isSelected && (
                                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                        Selected (Active)
                                    </span>
                                )}
                            </label>
                        );
                    })}
                </div>

                <p className="mt-3 text-xs text-slate-500">
                    Only one page can be active for post and live streaming controls at a time.
                </p>
            </section>

            {/* Required Permissions Card */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900">
                    Required Permissions
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {PERMISSIONS.map((perm) => (
                        <div key={perm.title} className="flex items-start gap-2.5">
                            <svg
                                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <div>
                                <p className="text-sm font-medium text-slate-900">{perm.title}</p>
                                <p className="text-xs text-slate-500">{perm.description}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <p className="mt-4 text-xs text-slate-500">
                    All 4 permissions are required for full app functionality.
                </p>
            </section>

            {/* Footer Actions */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={handleDisconnect}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                    Cancel / Disconnect
                </button>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={!selectedPageId}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Save Connection & Continue
                </button>
            </div>
        </div>
    )
}

export default FacebookAuthentication