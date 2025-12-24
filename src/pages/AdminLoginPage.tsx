import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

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
        <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center p-8">
            <div className="w-full max-w-[800px] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] flex min-h-[520px]">

                {/* Left Panel - Green Admin Theme */}
                <div
                    className="hidden md:flex w-[45%] p-12 flex-col"
                    style={{ backgroundColor: '#388e3c' }}
                >
                    <div className="mb-auto">
                        <h2 className="text-white text-4xl font-medium mb-6 leading-snug">
                            Admin Portal
                        </h2>
                        <p className="text-white/80 text-xl leading-relaxed">
                            Manage products, orders, users, and store analytics
                        </p>
                    </div>
                    <img
                        src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
                        alt="Admin"
                        className="w-48 mx-auto mt-auto opacity-90"
                    />
                </div>

                {/* Right Panel - Form */}
                <div className="flex-1 p-12 flex flex-col justify-center">

                    <div className="md:hidden text-center mb-12">
                        <h1 className="text-3xl font-medium text-[#388e3c] mb-3">Admin Portal</h1>
                    </div>

                    <form onSubmit={handleAuth}>

                        <div className="mb-12">
                            <label className="block text-sm text-gray-600 mb-3 font-medium tracking-wide">
                                Admin Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full border-b-2 border-gray-300 focus:border-[#388e3c] py-3 text-lg outline-none transition-colors"
                                placeholder="admin@company.com"
                            />
                        </div>

                        <div className="mb-10">
                            <label className="block text-sm text-gray-600 mb-3 font-medium tracking-wide">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full border-b-2 border-gray-300 focus:border-[#388e3c] py-3 text-lg outline-none transition-colors"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 bg-[#388e3c] text-white text-base font-semibold rounded shadow-md hover:bg-[#2e7d32] transition-colors disabled:opacity-70 uppercase tracking-wider"
                        >
                            {loading ? 'Please wait...' : (isLogin ? 'Access Dashboard' : 'Create Account')}
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t border-gray-200 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="text-gray-500 text-base hover:text-[#388e3c] transition-colors"
                        >
                            ← Back to Portal
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-[#388e3c] text-base font-semibold"
                        >
                            {isLogin ? 'New Admin? Sign Up' : 'Have Account? Login'}
                        </button>
                    </div>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
