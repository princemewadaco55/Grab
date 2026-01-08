import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { Shield, Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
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
                    await supabase.auth.updateUser({ data: { role: 'admin' } });
                    addToast('Welcome, Administrator!', 'success');
                    setTimeout(() => navigate('/admin'), 500);
                }
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { role: 'admin' } }
                });
                if (error) {
                    addToast(error.message, 'error');
                } else {
                    addToast('Admin account created!', 'success');
                    setTimeout(() => navigate('/admin'), 500);
                }
            }
        } catch (err: any) {
            addToast('Authentication failed.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fffa] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-emerald-100/60 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-teal-100/60 rounded-full blur-3xl animate-pulse" />
            </div>

            <div className="w-full max-w-md bg-white/80 backdrop-blur-xl shadow-[0_20px_40px_-15px_rgba(16,185,129,0.1)] rounded-3xl p-8 sm:p-10 border border-emerald-100/50 relative z-10">
                {/* Header */}
                <div className="mb-10 text-center">
                    <Link to="/login" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-600 mb-8 transition-colors text-sm font-medium">
                        <ArrowLeft size={16} /> Back to Portal
                    </Link>

                    <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Shield className="text-emerald-600" size={32} />
                    </div>

                    <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
                        {isLogin ? 'Admin Portal' : 'Register Admin'}
                    </h1>
                    <p className="text-slate-500 text-base">
                        {isLogin
                            ? 'Secure access for store management'
                            : 'Create a new administrative account'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Admin Email</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                placeholder="admin@company.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all active:translate-y-0 disabled:opacity-70 flex items-center justify-center gap-2 group mt-2"
                    >
                        {loading ? 'Verifying...' : (
                            <>
                                {isLogin ? 'Access Dashboard' : 'Create Account'}
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-8 border-t border-slate-100 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-emerald-600 font-bold hover:text-emerald-700 hover:underline transition-colors focus:outline-none"
                    >
                        {isLogin ? 'Register New Admin' : 'Back to Login'}
                    </button>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
