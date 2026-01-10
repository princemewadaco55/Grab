import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { ArrowLeft, Mail, Lock, ArrowRight, ShoppingBag } from 'lucide-react';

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
                        addToast('Account created! Please check your email to verify.', 'success');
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
        <div className="min-h-screen flex bg-white font-sans">
            {/* LEFT SIDE - BRANDING */}
            <div className="hidden lg:flex w-[45%] bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#334155] relative overflow-hidden flex-col justify-center px-16 text-white text-center sm:text-left">
                {/* Abstract Shapes */}
                <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-600/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-indigo-500/20 rounded-full blur-[120px]" />

                {/* Content Container */}
                <div className="relative z-10 max-w-md">
                    <div className="flex items-center gap-3 mb-10 text-3xl font-black tracking-tighter">
                        <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-md border border-white/10">
                            <ShoppingBag className="w-8 h-8 text-blue-400" />
                        </div>
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                            GRAB
                        </span>
                    </div>

                    <h1 className="text-5xl md:text-6xl font-bold mb-8 leading-[1.1] tracking-tight">
                        {isLogin ? (
                            <>
                                Welcome <br />
                                <span className="text-blue-400">Back!</span>
                            </>
                        ) : (
                            <>
                                Join the <br />
                                <span className="text-blue-400">Revolution.</span>
                            </>
                        )}
                    </h1>

                    <p className="text-slate-300 text-lg leading-relaxed mb-12">
                        {isLogin
                            ? 'Sign in to access your personalized shopping experience, track orders, and get exclusive rewards.'
                            : 'Create an account to unlock member-only deals, faster checkout, and curated recommendations.'}
                    </p>

                    {/* Testimonial or Trust Indicator */}
                    <div className="flex items-center gap-4 pt-10 border-t border-white/10">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className={`w-10 h-10 rounded-full border-2 border-[#1e293b] bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600`}>
                                    U{i}
                                </div>
                            ))}
                        </div>
                        <div className="text-sm font-medium text-slate-400">
                            Trusted by <span className="text-white">2M+ Shoppers</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE - FORM */}
            <div className="w-full lg:w-[55%] flex flex-col justify-center items-center p-8 sm:p-16 relative bg-white">

                {/* Mobile Back Link */}
                <div className="absolute top-8 left-8 sm:left-12">
                    <Link to="/login" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-semibold text-sm group">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Back</span>
                    </Link>
                </div>

                <div className="w-full max-w-md space-y-10">
                    {/* Header Group */}
                    <div className="text-center lg:text-left space-y-2">
                        <div className="inline-flex lg:hidden w-14 h-14 bg-blue-600 rounded-xl items-center justify-center mb-6 shadow-lg shadow-blue-600/30">
                            <ShoppingBag className="text-white" size={28} />
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                            {isLogin ? 'Sign In' : 'Create Account'}
                        </h2>
                        <p className="text-slate-500 text-lg">
                            {isLogin ? 'Enter your details to continue.' : 'Get started in seconds.'}
                        </p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-6">
                        {/* Email Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Email</label>
                            <div className="relative group">
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    // Removed icon chamber, went for cleaner internal icon
                                    className="w-full pl-12 pr-4 h-14 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-600 focus:ring-0 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400 hover:border-slate-300"
                                    placeholder="name@example.com"
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                    <Mail size={22} />
                                </div>
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-sm font-bold text-slate-700">Password</label>
                                {isLogin && (
                                    <Link to="/forgot-password" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                                        Forgot?
                                    </Link>
                                )}
                            </div>
                            <div className="relative group">
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 h-14 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-600 focus:ring-0 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400 hover:border-slate-300"
                                    placeholder="••••••••"
                                    minLength={6}
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                    <Lock size={22} />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-xl shadow-blue-600/20 hover:shadow-blue-600/40 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-70 flex items-center justify-center gap-3"
                        >
                            {loading ? 'Processing...' : (
                                <>
                                    {isLogin ? 'Sign In' : 'Create Account'}
                                    <ArrowRight size={22} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="text-center pt-2">
                        <p className="text-slate-500 font-medium">
                            {isLogin ? "Not a member?" : "Already have an account?"}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="ml-2 text-blue-600 font-bold hover:underline focus:outline-none"
                            >
                                {isLogin ? 'Register Now' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
