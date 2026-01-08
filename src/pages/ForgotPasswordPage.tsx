import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const { toasts, addToast, removeToast } = useToast();

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            addToast('Please enter your email address', 'warning');
            return;
        }

        setLoading(true);
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) {
            console.error('Password reset error:', error);
            addToast(error.message, 'error');
        } else {
            console.log('Password reset email sent successfully to:', email);
            setSent(true);
            addToast('Password reset link sent!', 'success');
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
                        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Forgot Password?</h1>
                        <p className="text-slate-500 text-base leading-relaxed max-w-[90%] mx-auto">
                            No worries! Enter your email and we'll send you reset instructions.
                        </p>
                    </div>

                    {sent ? (
                        <div className="text-center space-y-8">
                            <div className="bg-green-50 text-green-700 p-6 rounded-2xl flex flex-col items-center justify-center gap-4 border border-green-100">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                </div>
                                <div className="space-y-1">
                                    <span className="font-bold text-lg block">Check your email</span>
                                    <p className="text-sm text-green-800/80">
                                        We've sent a password reset link to <span className="font-semibold">{email}</span>.
                                    </p>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <p className="text-slate-500 mb-4 font-medium">Didn't receive the email?</p>
                                <button
                                    onClick={() => setSent(false)}
                                    className="text-primary-600 font-bold hover:text-primary-700 hover:underline transition-all"
                                >
                                    Click to resend
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleReset} className="space-y-8">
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
                                disabled={loading}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary-600/30 hover:shadow-primary-600/40 hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg overflow-hidden relative"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                        Sending Link...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        Send Reset Link <ArrowRight className="w-5 h-5" />
                                    </span>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* Separated Back Button Container */}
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
