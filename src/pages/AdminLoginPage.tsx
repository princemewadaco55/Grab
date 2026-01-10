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
        <div className="min-h-screen flex bg-white font-sans">
            {/* LEFT SIDE - BRANDING */}
            <div className="hidden lg:flex w-[45%] bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#0f766e] relative overflow-hidden flex-col justify-center px-16 text-white text-center sm:text-left">
                {/* Abstract Shapes */}
                <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-emerald-600/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-teal-500/20 rounded-full blur-[120px]" />

                {/* Content Container */}
                <div className="relative z-10 max-w-md">
                    <div className="flex items-center gap-3 mb-10 text-3xl font-black tracking-tighter">
                        <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-md border border-white/10">
                            <Shield className="w-8 h-8 text-emerald-400" />
                        </div>
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-emerald-200">
                            GRAB ADMIN
                        </span>
                    </div>

                    <h1 className="text-5xl md:text-6xl font-bold mb-8 leading-[1.1] tracking-tight">
                        {isLogin ? (
                            <>
                                System <br />
                                <span className="text-emerald-400">Control.</span>
                            </>
                        ) : (
                            <>
                                New <br />
                                <span className="text-emerald-400">Admin.</span>
                            </>
                        )}
                    </h1>

                    <p className="text-emerald-100/80 text-lg leading-relaxed mb-12">
                        {isLogin
                            ? 'Secure centralized management for inventory, analytics, and global settings.'
                            : 'Initialize a new administrator node with secure credentials.'}
                    </p>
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
                        <div className="inline-flex lg:hidden w-14 h-14 bg-emerald-600 rounded-xl items-center justify-center mb-6 shadow-lg shadow-emerald-600/30">
                            <Shield className="text-white" size={28} />
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                            {isLogin ? 'Admin Access' : 'Register Admin'}
                        </h2>
                        <p className="text-slate-500 text-lg">
                            {isLogin ? 'Verify your identity to proceed.' : 'Create secure access credentials.'}
                        </p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-6">
                        {/* Email Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Admin Email</label>
                            <div className="relative group">
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 h-14 bg-white border-2 border-slate-100 rounded-2xl focus:border-emerald-600 focus:ring-0 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400 hover:border-slate-300"
                                    placeholder="admin@grab.com"
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                                    <Mail size={22} />
                                </div>
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                            <div className="relative group">
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 h-14 bg-white border-2 border-slate-100 rounded-2xl focus:border-emerald-600 focus:ring-0 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400 hover:border-slate-300"
                                    placeholder="••••••••"
                                    minLength={6}
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                                    <Lock size={22} />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg rounded-2xl shadow-xl shadow-emerald-600/20 hover:shadow-emerald-600/40 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-70 flex items-center justify-center gap-3"
                        >
                            {loading ? 'Verifying...' : (
                                <>
                                    {isLogin ? 'Access Dashboard' : 'Create System ID'}
                                    <ArrowRight size={22} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="text-center pt-2">
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-emerald-600 font-bold hover:underline focus:outline-none"
                        >
                            {isLogin ? 'Register New Admin' : 'Back to Login'}
                        </button>
                    </div>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
