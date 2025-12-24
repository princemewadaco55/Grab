import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import { Mail, Lock, User, UserPlus, Github, ShoppingBag, Shield, Truck } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState<'customer' | 'admin' | 'delivery'>('customer');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();

    const [status, setStatus] = useState<{ type: 'error' | 'success' | 'info'; message: string } | null>(null);

    // Check connection and session on mount
    useEffect(() => {
        const checkSessionAndConnection = async () => {
            // 1. Check Session
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const role = session.user.user_metadata.role || 'customer';
                if (role === 'admin') navigate('/admin');
                else if (role === 'delivery') navigate('/delivery');
                else navigate('/dashboard');
                return;
            }

            // 2. Check Connection
            try {
                const { error } = await supabase.from('products').select('count', { count: 'exact', head: true });
                if (error) {
                    console.error("Supabase connection check failed:", error);
                    setStatus({ type: 'error', message: `Database Connection Error: ${error.message}. Please check your internet or configuration.` });
                } else {
                    console.log("Supabase connection confirmed.");
                }
            } catch (err: any) {
                setStatus({ type: 'error', message: `Network Error: ${err.message}` });
            }
        };
        checkSessionAndConnection();
    }, [navigate]); // Empty dependency array means this runs once on mount

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Signup started for:", email); // DEBUG
        setLoading(true);
        setStatus(null); // Clear previous status

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        role: role,
                    },
                },
            });

            console.log("Supabase response:", { data, error }); // DEBUG

            if (error) {
                console.error("Signup error:", error);

                // Detailed Error Handling
                if (error.message.includes('rate limit')) {
                    setStatus({ type: 'error', message: "⚠️ Rate Limit Exceeded: You are trying too fast. Please wait 15 minutes or use a different email (e.g. user+test1@gmail.com)." });
                } else if (error.message.includes('security purposes')) {
                    setStatus({ type: 'error', message: "🛑 Security Block: Please try a different email provider or IP." });
                } else {
                    setStatus({ type: 'error', message: `❌ Sign Up Failed: ${error.message}` });
                }
            } else {
                console.log("Signup success!");
                // Check if user is actually created or if confirm is needed
                if (data.user && !data.session) {
                    setStatus({ type: 'success', message: "✨ Account Created! Please CHECK YOUR EMAIL to verify your account before logging in." });
                } else {
                    setStatus({ type: 'success', message: "✨ Account Created! Redirecting..." });
                    addToast('Account created!', 'success');
                    setTimeout(() => navigate('/login'), 2000);
                }
            }
        } catch (err: any) {
            console.error("Unexpected error:", err);
            setStatus({ type: 'error', message: `💥 System Error: ${err.message}` });
        } finally {
            setLoading(false);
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
                            <div className="text-center mb-8">
                                <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Join Grab</h1>
                                <p className="text-gray-500 font-medium">Select your role and create account</p>
                            </div>

                            {/* Role Selection */}
                            <div className="mb-6">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1 mb-3 block">Register As</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { id: 'customer' as const, name: 'Customer', icon: ShoppingBag, color: 'primary' },
                                        { id: 'admin' as const, name: 'Admin', icon: Shield, color: 'gray' },
                                        { id: 'delivery' as const, name: 'Delivery Partner', icon: Truck, color: 'blue' }
                                    ].map((r) => (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => setRole(r.id)}
                                            className={`p-3 rounded-xl border-2 transition-all ${role === r.id
                                                ? `border-${r.color}-500 bg-${r.color}-50`
                                                : 'border-gray-100 hover:border-gray-200'
                                                }`}
                                        >
                                            <r.icon
                                                size={24}
                                                className={`mx-auto mb-1 ${role === r.id ? `text-${r.color}-600` : 'text-gray-400'
                                                    }`}
                                            />
                                            <p className={`text-[10px] font-black uppercase ${role === r.id ? `text-${r.color}-600` : 'text-gray-500'
                                                }`}>
                                                {r.name}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {status && (
                                <div className={`mb-8 p-5 rounded-2xl border-2 text-sm font-bold animate-fade-in flex items-center justify-center text-center leading-relaxed shadow-sm ${status.type === 'error'
                                    ? 'bg-red-50 border-red-100 text-red-600'
                                    : 'bg-green-50 border-green-100 text-green-600'
                                    }`}>
                                    {status.message}
                                </div>
                            )}

                            <form onSubmit={handleSignup} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Full Name</label>
                                    <div className="relative group">
                                        <User size={20} className={`absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-all duration-300 ${fullName ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`} />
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
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Password</label>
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
                                    {loading ? 'Creating Account...' : (
                                        <>
                                            Create {role === 'customer' ? 'Customer' : role === 'admin' ? 'Admin' : 'Delivery Partner'} Account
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

                            <button className="w-full py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-gray-50 transition-all active:scale-95 mb-10 hover:border-gray-200">
                                <Github size={20} />
                                Github
                            </button>

                            <p className="text-center text-sm font-bold text-gray-500">
                                Already have an account?{' '}
                                <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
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
        </div >
    );
}
