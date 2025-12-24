import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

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
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) {
                    addToast(error.message.includes("Invalid login credentials")
                        ? "Incorrect email or password."
                        : error.message, 'error');
                } else {
                    addToast('Welcome back!', 'success');
                    navigate('/');
                }
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { role: 'customer' } }
                });
                if (error) {
                    addToast(error.message, 'error');
                } else {
                    addToast('Account created! You can now log in.', 'success');
                    setIsLogin(true);
                }
            }
        } catch (error: any) {
            addToast('An unexpected error occurred.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center p-8">
            {/* Login Container */}
            <div className="w-full max-w-[800px] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] flex min-h-[550px]">

                {/* Left Panel - Blue Branding */}
                <div
                    className="hidden md:flex w-[45%] p-12 flex-col"
                    style={{ backgroundColor: '#2874f0' }}
                >
                    <div className="mb-auto">
                        <h2 className="text-white text-4xl font-medium mb-6 leading-snug">
                            {isLogin ? 'Login' : 'Looks like you\'re new here!'}
                        </h2>
                        <p className="text-white/80 text-xl leading-relaxed">
                            {isLogin
                                ? 'Get access to your Orders, Wishlist and Recommendations'
                                : 'Sign up with your email to get started'
                            }
                        </p>
                    </div>
                    <img
                        src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
                        alt="Login"
                        className="w-52 mx-auto mt-auto"
                    />
                </div>

                {/* Right Panel - Form */}
                <div className="flex-1 p-12 flex flex-col justify-center">

                    {/* Mobile Header */}
                    <div className="md:hidden text-center mb-12">
                        <h1 className="text-3xl font-medium text-[#2874f0] mb-3">Grab</h1>
                        <p className="text-gray-500 text-base">
                            {isLogin ? 'Login to continue' : 'Create your account'}
                        </p>
                    </div>

                    <form onSubmit={handleAuth}>

                        {/* Email Field */}
                        <div className="mb-12">
                            <label className="block text-sm text-gray-600 mb-3 font-medium tracking-wide">
                                Enter Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full border-b-2 border-gray-300 focus:border-[#2874f0] py-3 text-lg outline-none transition-colors"
                                placeholder="your@email.com"
                            />
                        </div>

                        {/* Password Field */}
                        <div className="mb-10">
                            <label className="block text-sm text-gray-600 mb-3 font-medium tracking-wide">
                                Enter Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full border-b-2 border-gray-300 focus:border-[#2874f0] py-3 text-lg outline-none transition-colors"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>

                        {/* Terms Text */}
                        <p className="text-sm text-gray-500 leading-7 mb-8">
                            By continuing, you agree to Grab's{' '}
                            <span className="text-[#2874f0] cursor-pointer hover:underline">Terms of Use</span> and{' '}
                            <span className="text-[#2874f0] cursor-pointer hover:underline">Privacy Policy</span>.
                        </p>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 bg-[#fb641b] text-white text-base font-semibold rounded shadow-md hover:shadow-lg transition-shadow disabled:opacity-70 uppercase tracking-wider"
                        >
                            {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Continue')}
                        </button>

                        {/* OR Divider */}
                        <div className="text-center text-gray-400 text-base font-medium my-8">
                            OR
                        </div>

                        {/* OTP Button */}
                        <button
                            type="button"
                            className="w-full h-14 text-[#2874f0] text-base font-semibold bg-white border border-gray-300 rounded hover:border-[#2874f0] transition-colors shadow-sm"
                        >
                            Request OTP
                        </button>
                    </form>

                    {/* Toggle Mode - Separated from form */}
                    <div className="mt-12 pt-8 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => setIsLogin(!isLogin)}
                            className="w-full text-[#2874f0] text-base font-semibold py-4 bg-gray-50 hover:bg-gray-100 transition-colors rounded"
                        >
                            {isLogin ? 'New to Grab? Create an account' : 'Existing User? Log in'}
                        </button>
                    </div>
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
