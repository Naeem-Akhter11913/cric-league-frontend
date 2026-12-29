import React, { useState } from 'react';
import FacebookAuthentication from './FacebookAuthentication';
import PostsAndComments from './PostsAndComments';
import LiveStudio from './LiveStudio';
import LiveBroadcasts from './LiveBroadcasts';

const TABS = [
    { id: 'connect', label: 'Connect' },
    { id: 'posts', label: 'Posts & Comments' },
    { id: 'studio', label: 'Live Studio' },
    { id: 'broadcasts', label: 'Live Broadcasts' },
];


const Integration = () => {
    const [activeTab, setActiveTab] = useState('connect');
    const [isConnected, setIsConnected] = useState(true);


    return (
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-4 pb-8 sm:px-6 lg:px-8">
            <div className="mx-auto">
                {/* Sticky Header + Horizontal Tabs */}
                <div className="sticky top-0 z-20 bg-slate-50 pt-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                Facebook Integration
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Manage your connected Page, posts, comments, and live cricket broadcasts
                            </p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${isConnected
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                    : 'bg-slate-100 text-slate-700 ring-slate-500/20'
                                    }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-slate-400'
                                        }`}
                                />
                                {isConnected ? 'Status: Connected' : 'Status: Disconnected'}
                            </span>
                            <span className="mt-1 text-xs text-slate-400">
                                {isConnected ? 'Active Page synced' : 'Connection Required'}
                            </span>
                        </div>
                    </div>

                    {/* Horizontal Tabs */}
                    <div className="mt-6 border-b border-slate-200">
                        <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Tabs">
                            {TABS.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-colors ${isActive
                                            ? 'border-blue-600 text-blue-600'
                                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>



                {/* Tab Content */}
                <div className="mt-6">
                    {activeTab === 'connect' && (
                        <FacebookAuthentication isConnected={isConnected} setIsConnected={setIsConnected} />
                    )}

                    {/* Empty Tab Placeholders */}
                    {activeTab === 'posts' && (
                        <PostsAndComments />
                    )}

                    {activeTab === 'studio' && (
                        <LiveStudio />
                    )}

                    {activeTab === 'broadcasts' && (
                        <LiveBroadcasts />
                    )}
                </div>
            </div>
        </div> 
    );
}

export default Integration