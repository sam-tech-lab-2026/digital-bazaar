import Link from "next/link";
import { ArrowRight, CheckCircle, Shield, Zap } from "lucide-react";

export default function Home() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
            {/* Navbar */}
            <nav className="w-full max-w-5xl mx-auto p-6 flex justify-between items-center">
                <div className="font-bold text-xl tracking-tight">PoliteBot 🤖</div>
                <Link
                    href="/dashboard"
                    className="bg-black text-white px-5 py-2 rounded-md hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                    Login
                </Link>
            </nav>

            {/* Hero */}
            <main className="flex-grow flex flex-col items-center justify-center text-center px-6 py-20">
                <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold mb-6">
                    For Freelancers & Agencies
                </div>
                <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-3xl">
                    Get Paid Without Being <span className="text-blue-600">Awkward.</span>
                </h1>
                <p className="text-xl text-gray-600 max-w-2xl mb-10 leading-relaxed">
                    Automated, polite invoice reminders that escalate gently. <br />
                    Connect your Stripe account in 30 seconds. We chase the money so you don't have to.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                        href="/dashboard"
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
                    >
                        Connect Stripe <ArrowRight className="w-5 h-5" />
                    </Link>
                    <a
                        href="#how-it-works"
                        className="flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-200 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-50 transition-all"
                    >
                        How it works
                    </a>
                </div>

                {/* Social Proof / Trust */}
                <div className="mt-16 text-gray-400 text-sm font-medium uppercase tracking-wider">
                    Works with
                </div>
                <div className="mt-4 flex gap-8 opacity-60 grayscale">
                    {/* Mock Logos */}
                    <span className="text-2xl font-bold text-slate-400">stripe</span>
                    <span className="text-2xl font-bold text-slate-400">Wise</span>
                    <span className="text-2xl font-bold text-slate-400">PayPal</span>
                </div>
            </main>

            {/* Features Grid */}
            <section id="how-it-works" className="bg-white py-20 border-t border-gray-100 w-full">
                <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-12">
                    <div className="space-y-4">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                            <Zap className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold">Set & Forget</h3>
                        <p className="text-gray-500">
                            Define your rules once (e.g., "Send polite nudge after 3 days"). We handle the rest automatically.
                        </p>
                    </div>
                    <div className="space-y-4">
                        <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold">Escalation Logic</h3>
                        <p className="text-gray-500">
                            We start polite ("Just a friendly reminder"), then get firm ("Overdue notice"), so you maintain relationships.
                        </p>
                    </div>
                    <div className="space-y-4">
                        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold">Zero Ops</h3>
                        <p className="text-gray-500">
                            No new dashboard to learn. We sync directly with your Stripe Invoices. If they pay, we stop chasing.
                        </p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="w-full max-w-5xl mx-auto p-8 text-center text-gray-400 text-sm">
                © 2026 PoliteBot Inc. Built by a Solo Founder.
            </footer>
        </div>
    );
}
