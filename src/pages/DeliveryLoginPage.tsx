import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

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
        <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center p-8">
            <div className="w-full max-w-[800px] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] flex min-h-[520px]">

                {/* Left Panel - Orange Delivery Theme */}
                <div
                    className="hidden md:flex w-[45%] p-12 flex-col"
                    style={{ backgroundColor: '#fb641b' }}
                >
                    <div className="mb-auto">
                        <h2 className="text-white text-4xl font-medium mb-6 leading-snug">
                            Delivery Partner
                        </h2>
                        <p className="text-white/90 text-xl leading-relaxed">
                            Join our delivery fleet. View orders, update status, and track earnings
                        </p>
                    </div>
                    <img
                        src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
                        alt="Delivery"
                        className="w-48 mx-auto mt-auto opacity-90"
                    />
                </div>

                {/* Right Panel - Form */}
                <div className="flex-1 p-12 flex flex-col justify-center">

                    <div className="md:hidden text-center mb-12">
                        <h1 className="text-3xl font-medium text-[#fb641b] mb-3">Delivery Partner</h1>
                    </div>

                    <form onSubmit={handleAuth}>

                        <div className="mb-12">
                            <label className="block text-sm text-gray-600 mb-3 font-medium tracking-wide">
                                Driver Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full border-b-2 border-gray-300 focus:border-[#fb641b] py-3 text-lg outline-none transition-colors"
                                placeholder="driver@email.com"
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
                                className="w-full border-b-2 border-gray-300 focus:border-[#fb641b] py-3 text-lg outline-none transition-colors"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 bg-[#fb641b] text-white text-base font-semibold rounded shadow-md hover:bg-[#f85506] transition-colors disabled:opacity-70 uppercase tracking-wider"
                        >
                            {loading ? 'Connecting...' : (isLogin ? 'Start Route' : 'Register')}
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t border-gray-200 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="text-gray-500 text-base hover:text-[#fb641b] transition-colors"
                        >
                            ← Back to Portal
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-[#fb641b] text-base font-semibold"
                        >
                            {isLogin ? 'New Driver? Sign Up' : 'Already registered? Login'}
                        </button>
                    </div>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
