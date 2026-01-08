import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { ArrowLeft, Mail, Lock, ArrowRight } from 'lucide-react';

export default function CustomerAuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const role = session.user.user_metadata.role || 'customer';
                if (role === 'admin') navigate('/admin');
                else if (role === 'delivery') navigate('/delivery');
                else navigate('/');
            }
        };
        checkSession();
    }, [navigate]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isLogin) {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) {
                    addToast(error.message.includes("Invalid login credentials")
                        ? "Incorrect email or password."
                        : error.message === "Email not confirmed"
                            ? "Please verify your email before logging in."
                            : error.message, 'error');
                } else {
                    // Check if email is verified
                    if (data.user && !data.user.email_confirmed_at) {
                        addToast('Please verify your email to continue.', 'warning');
                        navigate('/resend-verification');
                        return;
                    }
                    addToast('Welcome back!', 'success');
                    navigate('/');
                }
            } else {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { role: 'customer' },
                        emailRedirectTo: `${window.location.origin}/verify-email`
                    }
                });
                if (error) {
                    addToast(error.message, 'error');
                } else {
                    if (data.user) {
                        addToast('Account created! Please check your email to verify your account.', 'success');
                        // Show verification message
                        navigate('/resend-verification');
                    }
                }
            }
        } catch (error: any) {
            addToast('An unexpected error occurred.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8faff] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-3xl" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100/50 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md bg-white/80 backdrop-blur-xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] rounded-3xl p-8 sm:p-10 border border-white/50 relative z-10 transition-all duration-500">
                {/* Header */}
                <div className="mb-10 text-center">
                    <Link to="/login" className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-600 mb-8 transition-colors text-sm font-medium">
                        <ArrowLeft size={16} /> Back to Portal
                    </Link>

                    <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
                        {isLogin ? 'Welcome Back!' : 'Create Account'}
                    </h1>
                    <p className="text-slate-500 text-base">
                        {isLogin
                            ? 'Enter your credentials to access your account'
                            : 'Join us today and start your journey'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Email</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2874f0] transition-colors">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2874f0] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2874f0] transition-colors">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2874f0] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>
                    </div>

                    {isLogin && (
                        <div className="flex justify-end">
                            <Link to="/forgot-password" className="text-sm font-semibold text-[#2874f0] hover:text-blue-700 transition-colors">
                                Forgot Password?
                            </Link>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-[#2874f0] hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all active:translate-y-0 disabled:opacity-70 flex items-center justify-center gap-2 group"
                    >
                        {loading ? 'Please wait...' : (
                            <>
                                {isLogin ? 'Sign In' : 'Create Account'}
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-8 border-t border-slate-100 text-center">
                    <p className="text-slate-500 font-medium">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="ml-2 text-[#2874f0] font-bold hover:underline focus:outline-none"
                        >
                            {isLogin ? 'Sign Up' : 'Log In'}
                        </button>
                    </p>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
