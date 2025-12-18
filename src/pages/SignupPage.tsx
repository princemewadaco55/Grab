import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import { Mail, Lock, User, UserPlus, Github } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });

        if (error) {
            addToast(error.message, 'error');
            setLoading(false);
        } else {
            addToast('Account created! Please check your email.', 'success');
            setTimeout(() => navigate('/login'), 2000);
        }
    };

    return (
        <div className="min-h-screen bg-mesh flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 flex items-center justify-center p-6 py-20">
                <div className="w-full max-w-[450px] animate-fade-in">
                    <div className="bg-white/80 backdrop-blur-2xl p-8 md:p-12 rounded-[40px] shadow-2xl border border-white/50 relative overflow-hidden">
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 h-32 w-32 bg-secondary-100/50 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                        <div className="absolute bottom-0 left-0 h-32 w-32 bg-primary-100/50 rounded-full -ml-16 -mb-16 blur-2xl"></div>

                        <div className="relative z-10">
                            <div className="text-center mb-10">
                                <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Join Grab</h1>
                                <p className="text-gray-500 font-medium">Start your premium journey today</p>
                            </div>

                            <form onSubmit={handleSignup} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Full Name</label>
                                    <div className="relative group">
                                        <User size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                                        <input
                                            type="text"
                                            required
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full rounded-2xl bg-gray-50/50 border-2 border-transparent py-4 pl-14 pr-6 outline-none transition-all focus:bg-white focus:border-primary-100 focus:ring-4 focus:ring-primary-50/50 text-gray-900 font-semibold"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Email Address</label>
                                    <div className="relative group">
                                        <Mail size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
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
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Password</label>
                                    <div className="relative group">
                                        <Lock size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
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
                                    {loading ? 'Creating Account...' : (
                                        <>
                                            Create Account
                                            <UserPlus size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="relative my-8 text-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-100"></div>
                                </div>
                                <span className="relative px-4 bg-white/0 text-[10px] font-black uppercase tracking-widest text-gray-300">Or Join With</span>
                            </div>

                            <button className="w-full py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-gray-50 transition-all active:scale-95 mb-10">
                                <Github size={20} />
                                Github
                            </button>

                            <p className="text-center text-sm font-bold text-gray-500">
                                Already have an account?{' '}
                                <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
