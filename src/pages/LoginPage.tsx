import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import { Mail, Lock, LogIn, Github } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            addToast(error.message, 'error');
            setLoading(false);
        } else {
            addToast('Successfully logged in!', 'success');
            setTimeout(() => navigate('/dashboard'), 1000);
        }
    };

    return (
        <div className="min-h-screen bg-mesh flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 flex items-center justify-center p-6 py-20">
                <div className="w-full max-w-[450px] animate-fade-in">
                    <div className="bg-white/80 backdrop-blur-2xl p-8 md:p-12 rounded-[40px] shadow-2xl border border-white/50 relative overflow-hidden">
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 h-32 w-32 bg-primary-100/50 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                        <div className="absolute bottom-0 left-0 h-32 w-32 bg-secondary-100/50 rounded-full -ml-16 -mb-16 blur-2xl"></div>

                        <div className="relative z-10">
                            <div className="text-center mb-10">
                                <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Welcome Back</h1>
                                <p className="text-gray-500 font-medium">Elevate your shopping experience</p>
                            </div>

                            <form onSubmit={handleLogin} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Email Address</label>
                                    <div className="relative group">
                                        <Mail size={20} className={`absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-all duration-300 ${email ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`} />
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full rounded-2xl bg-gray-50/50 border-2 border-transparent py-4 pl-14 pr-6 outline-none transition-all focus:bg-white focus:border-primary-100 focus:ring-4 focus:ring-primary-50/50 text-gray-900 font-semibold"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center ml-1">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Password</label>
                                        <Link to="/forgot-password" title="Forgot Password" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-500 hover:text-primary-600">Forgot?</Link>
                                    </div>
                                    <div className="relative group">
                                        <Lock size={20} className={`absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-all duration-300 ${password ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`} />
                                        <input
                                            type="password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full rounded-2xl bg-gray-50/50 border-2 border-transparent py-4 pl-14 pr-6 outline-none transition-all focus:bg-white focus:border-primary-100 focus:ring-4 focus:ring-primary-50/50 text-gray-900 font-semibold"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="group btn-ripple w-full gradient-primary py-5 rounded-2xl text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {loading ? 'Authenticating...' : (
                                        <>
                                            Sign In
                                            <LogIn size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="relative my-8 text-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-100"></div>
                                </div>
                                <span className="relative px-4 bg-white/0 text-[10px] font-black uppercase tracking-widest text-gray-300">Or Continue With</span>
                            </div>

                            <button className="w-full py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-gray-50 transition-all active:scale-95 mb-10">
                                <Github size={20} />
                                Github
                            </button>

                            <p className="text-center text-sm font-bold text-gray-500">
                                New here?{' '}
                                <Link to="/signup" className="text-primary-600 hover:underline">Create an account</Link>
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        <Link to="/privacy" className="hover:text-gray-600">Privacy Policy</Link>
                        <span>•</span>
                        <Link to="/terms" className="hover:text-gray-600">Terms of Service</Link>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
