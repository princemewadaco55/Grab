import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { Truck, Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

export default function DeliveryLoginPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) {
                    addToast(error.message, 'error');
                } else {
                    await supabase.auth.updateUser({ data: { role: 'delivery' } });
                    addToast('Welcome back, Driver!', 'success');
                    setTimeout(() => navigate('/delivery'), 500);
                }
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { role: 'delivery' } }
                });
                if (error) {
                    addToast(error.message, 'error');
                } else {
                    addToast('Driver account created!', 'success');
                    setTimeout(() => navigate('/delivery'), 500);
                }
            }
        } catch (err: any) {
            addToast('Connection error.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#fffbf8] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-orange-100/60 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-amber-100/60 rounded-full blur-3xl animate-pulse" />
            </div>

            <div className="w-full max-w-md bg-white/80 backdrop-blur-xl shadow-[0_20px_40px_-15px_rgba(251,100,27,0.1)] rounded-3xl p-8 sm:p-10 border border-orange-100/50 relative z-10">
                {/* Header */}
                <div className="mb-10 text-center">
                    <Link to="/login" className="inline-flex items-center gap-2 text-slate-400 hover:text-[#fb641b] mb-8 transition-colors text-sm font-medium">
                        <ArrowLeft size={16} /> Back to Portal
                    </Link>

                    <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Truck className="text-[#fb641b]" size={32} />
                    </div>

                    <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
                        {isLogin ? 'Delivery Partner' : 'Join the Fleet'}
                    </h1>
                    <p className="text-slate-500 text-base">
                        {isLogin
                            ? 'Login to view routes and earnings'
                            : 'Sign up to start delivering today'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Driver Email</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#fb641b] transition-colors">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                placeholder="driver@email.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#fb641b] transition-colors">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-[#fb641b] hover:bg-[#f85506] text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-orange-500/40 hover:-translate-y-0.5 transition-all active:translate-y-0 disabled:opacity-70 flex items-center justify-center gap-2 group mt-2"
                    >
                        {loading ? 'Connecting...' : (
                            <>
                                {isLogin ? 'Start Route' : 'Register'}
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-8 border-t border-slate-100 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-[#fb641b] font-bold hover:text-[#e45b18] hover:underline transition-colors focus:outline-none"
                    >
                        {isLogin ? 'New Driver? Sign Up' : 'Back to Login'}
                    </button>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
