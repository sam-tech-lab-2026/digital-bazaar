'use client';
import { useState } from 'react';
import { Bell, Check, Pause, Play, Settings } from 'lucide-react';

export default function Dashboard() {
    const [stripeConnected, setStripeConnected] = useState(false);
    const [active, setActive] = useState(true);
    const [delay1, setDelay1] = useState(3);
    const [delay2, setDelay2] = useState(7);
    const [delay3, setDelay3] = useState(14);

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="font-bold text-xl tracking-tight flex items-center gap-2">
                    🤖 PoliteBot <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-mono">Live</span>
                </div>
                <div className="flex gap-4 items-center">
                    {stripeConnected && (
                        <div className="text-sm text-gray-500">Connected: <span className="text-gray-900 font-medium">acct_123456789</span></div>
                    )}

                    <button className="text-gray-400 hover:text-gray-600">
                        <Settings className="w-5 h-5" />
                    </button>
                </div>
            </header>
            <main className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <h2 className="font-bold text-lg mb-4">1. Connect Payments</h2>
                        {!stripeConnected ? (
                            <button
                                onClick={() => setStripeConnected(true)}
                                className="w-full py-3 bg-[#635BFF] hover:bg-[#544DCB] text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all"
                            >
                                Connect with Stripe
                            </button>
                        ) : (
                            <div className="flex items-center gap-3 bg-green-50 text-green-700 p-4 rounded-lg border border-green-100">
                                <Check className="w-5 h-5" />
                                <span className="font-medium">Stripe Connected Successfully</span>
                                <button onClick={() => setStripeConnected(false)} className="ml-auto text-sm underline text-green-600">Disconnect</button>
                            </div>
                        )}
                        <p className="text-xs text-gray-400 mt-3 text-center">
                            Read-only access to invoices. No write permissions to your bank.
                        </p>
                    </div>
                    <div className={`bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-8 ${!stripeConnected ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                        <div className="flex justify-between items-center">
                            <h2 className="font-bold text-lg">2. Chase Rules</h2>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setActive(!active)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${active ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                                >
                                    {active ? 'Pause All' : 'Resume All'}
                                </button>
                            </div>
                        </div>
                        <div className="flex gap-4 items-start">
                            <div className="mt-1 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">1</div>
                            <div className="flex-grow">
                                <div className="flex justify-between mb-2">
                                    <label className="font-medium text-gray-700">Polite Nudge</label>
                                    <span className="text-sm text-gray-500">{delay1} days after due</span>
                                </div>
                                <input type="range" min="1" max="10" value={delay1} onChange={(e) => setDelay1(parseInt(e.target.value))} className="w-full accent-blue-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
