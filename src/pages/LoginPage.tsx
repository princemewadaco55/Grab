import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import { Mail, Lock, Github, ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();

    // Check if user is already logged in
    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                navigate('/home');
            }
        };
        checkSession();
    }, [navigate]);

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
            await supabase.auth.updateUser({
                data: { role: 'customer' }
            });

            addToast('Welcome back!', 'success');
            setTimeout(() => navigate('/home'), 1000);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden">
            <Header cartItemCount={0} />

            {/* Mesh Gradient Background */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-200/20 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent-200/20 blur-[120px]" />
            </div>

            <main className="flex-1 flex items-center justify-center p-6 py-20 relative z-10">
                <div className="w-full max-w-[450px] animate-fade-in">

                    <div className="text-center mb-10">
                        <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">Welcome Back</h1>
                        <p className="text-gray-500 font-medium">Continue your shopping journey</p>
                    </div>

                    <div className="bg-white/70 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-neon border border-white/60">
                        {/* Decorative Elements */}
                        <div className="absolute -top-12 -left-12 opacity-50">
                            <div className="w-24 h-24 rounded-full border border-primary-100 flex items-center justify-center">
                                <div className="w-16 h-16 rounded-full bg-primary-50"></div>
                            </div>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4">Email</label>
                                <div className="relative group">
                                    <Mail size={20} className={`absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-all duration-300 ${email ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`} />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full rounded-2xl bg-white border border-gray-100 py-4 pl-14 pr-6 outline-none transition-all focus:border-primary-500 focus:shadow-[0_0_20px_rgba(20,184,166,0.1)] text-gray-900 font-bold placeholder-transparent"
                                        placeholder="john@example.com"
                                    />
                                    <span className={`absolute left-14 transition-all duration-300 pointer-events-none text-gray-400 font-medium ${email ? '-top-2 text-[10px] bg-white px-2' : 'top-1/2 -translate-y-1/2 text-sm'}`}>
                                        john@example.com
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center ml-4 mr-1">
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
                                        className="w-full rounded-2xl bg-white border border-gray-100 py-4 pl-14 pr-6 outline-none transition-all focus:border-primary-500 focus:shadow-[0_0_20px_rgba(20,184,166,0.1)] text-gray-900 font-bold placeholder-transparent"
                                        placeholder="••••••••"
                                    />
                                    <span className={`absolute left-14 transition-all duration-300 pointer-events-none text-gray-400 font-medium ${password ? '-top-2 text-[10px] bg-white px-2' : 'top-1/2 -translate-y-1/2 text-sm text-dots'}`}>
                                        ••••••••
                                    </span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="group w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 transition-all hover:bg-black hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {loading ? 'Signing In...' : (
                                    <>
                                        Sign In
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="relative my-8 text-center">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-100"></div>
                            </div>
                            <span className="relative px-4 bg-white/0 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-gray-300">Or</span>
                        </div>

                        <button className="w-full py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-gray-50 transition-all active:scale-95 mb-8">
                            <Github size={20} />
                            Github
                        </button>

                        <p className="text-center text-sm font-bold text-gray-500">
                            New here?{' '}
                            <Link to="/signup" className="text-primary-600 hover:text-primary-700 hover:underline">Create account</Link>
                        </p>
                    </div>

                    <div className="mt-8 flex justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-gray-300">
                        <Link to="/privacy" className="hover:text-gray-400">Privacy</Link>
                        <span>•</span>
                        <Link to="/terms" className="hover:text-gray-400">Terms</Link>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
