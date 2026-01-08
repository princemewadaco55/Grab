import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, ArrowRight } from 'lucide-react';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function ResendVerificationPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const { toasts, addToast, removeToast } = useToast();

    const handleResend = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            addToast('Please enter your email address', 'warning');
            return;
        }

        if (cooldown > 0) {
            addToast(`Please wait ${cooldown} seconds before resending`, 'warning');
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase.auth.resend({
                type: 'signup',
                email: email,
            });

            if (error) {
                addToast(error.message, 'error');
            } else {
                setSent(true);
                addToast('Verification email sent!', 'success');

                // Start 60-second cooldown
                setCooldown(60);
                const timer = setInterval(() => {
                    setCooldown((prev) => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            }
        } catch (err) {
            addToast('Failed to send verification email. Please try again.', 'error');
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 gap-16">
            <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                <div className="p-8 sm:p-12">
                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary-50 mb-6 shadow-sm">
                            <Mail className="w-10 h-10 text-primary-600" strokeWidth={1.5} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
                            Resend Verification Email
                        </h1>
                        <p className="text-slate-500 text-base leading-relaxed max-w-[90%] mx-auto">
                            Didn't receive the verification email? We'll send you a new one.
                        </p>
                    </div>

                    {sent ? (
                        <div className="text-center space-y-8">
                            <div className="bg-green-50 text-green-700 p-6 rounded-2xl flex flex-col items-center justify-center gap-4 border border-green-100">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                </div>
                                <div className="space-y-1">
                                    <span className="font-bold text-lg block">Email Sent!</span>
                                    <p className="text-sm text-green-800/80">
                                        We've sent a verification email to <span className="font-semibold">{email}</span>.
                                    </p>
                                    <p className="text-xs text-green-700 mt-2">
                                        Please check your inbox and spam folder.
                                    </p>
                                </div>
                            </div>

                            {cooldown > 0 && (
                                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                                    <p className="text-blue-700 text-sm font-semibold">
                                        You can request another email in {cooldown} seconds
                                    </p>
                                </div>
                            )}

                            <div className="pt-6 border-t border-slate-100">
                                <p className="text-slate-500 mb-4 font-medium">Still didn't receive it?</p>
                                <button
                                    onClick={() => setSent(false)}
                                    disabled={cooldown > 0}
                                    className={`text-primary-600 font-bold hover:text-primary-700 hover:underline transition-all ${cooldown > 0 ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                >
                                    Try a different email
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleResend} className="space-y-8">
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-slate-700 ml-1">
                                    Email Address
                                </label>
                                <div className="relative group">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full pl-14 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || cooldown > 0}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary-600/30 hover:shadow-primary-600/40 hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg overflow-hidden relative"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                        Sending...
                                    </span>
                                ) : cooldown > 0 ? (
                                    <span className="flex items-center justify-center gap-2">
                                        Wait {cooldown}s
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        Send Verification Email <ArrowRight className="w-5 h-5" />
                                    </span>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* Back Button */}
            <div>
                <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 text-slate-500 font-bold hover:text-slate-900 transition-colors bg-white/50 backdrop-blur-sm px-6 py-3 rounded-full border border-white/60 shadow-sm hover:shadow-md hover:bg-white"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Login
                </Link>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
