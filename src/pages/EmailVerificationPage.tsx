import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { supabase } from '../supabase';

export default function EmailVerificationPage() {
    const navigate = useNavigate();
    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
    const [errorMessage, setErrorMessage] = useState('');
    const [countdown, setCountdown] = useState(3);

    useEffect(() => {
        const verifyEmail = async () => {
            try {
                // When user clicks email link, Supabase automatically handles the verification
                // and redirects here with tokens in the hash fragment

                // Check current session (if link was valid, session should exist)
                const { data: { session }, error: sessionError } = await supabase.auth.getSession();

                console.log('Verification check - Session:', session, 'Error:', sessionError);

                if (session && session.user) {
                    // User is now logged in and email should be confirmed
                    if (session.user.email_confirmed_at) {
                        console.log('Email verified successfully!');
                        setStatus('success');

                        // Start countdown for redirect
                        const timer = setInterval(() => {
                            setCountdown((prev) => {
                                if (prev <= 1) {
                                    clearInterval(timer);
                                    navigate('/dashboard');
                                    return 0;
                                }
                                return prev - 1;
                            });
                        }, 1000);
                    } else {
                        // Session exists but email not confirmed yet (shouldn't happen)
                        setStatus('error');
                        setErrorMessage('Email verification is pending. Please check your inbox.');
                    }
                } else {
                    // No session means the link might be invalid/expired
                    // Check for error in URL hash
                    const hashParams = new URLSearchParams(window.location.hash.substring(1));
                    const errorDescription = hashParams.get('error_description');
                    const errorCode = hashParams.get('error');

                    console.log('No session found. Error:', errorCode, errorDescription);

                    if (errorCode || errorDescription) {
                        setStatus('error');
                        if (errorDescription?.includes('expired') || errorCode === 'otp_expired') {
                            setErrorMessage('This verification link has expired. Please request a new one.');
                        } else {
                            setErrorMessage(errorDescription?.replace(/\+/g, ' ') || 'Invalid or expired verification link.');
                        }
                    } else {
                        // Try to get user anyway
                        const { data: { user } } = await supabase.auth.getUser();
                        if (user && user.email_confirmed_at) {
                            setStatus('success');
                            const timer = setInterval(() => {
                                setCountdown((prev) => {
                                    if (prev <= 1) {
                                        clearInterval(timer);
                                        navigate('/dashboard');
                                        return 0;
                                    }
                                    return prev - 1;
                                });
                            }, 1000);
                        } else {
                            setStatus('error');
                            setErrorMessage('Unable to verify email. The link may be invalid or expired.');
                        }
                    }
                }
            } catch (err: any) {
                console.error('Verification error:', err);
                setStatus('error');
                setErrorMessage('An unexpected error occurred during verification.');
            }
        };

        verifyEmail();
    }, [navigate]);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                <div className="p-8 sm:p-12">
                    {/* Status Icon */}
                    <div className="text-center mb-10">
                        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 shadow-sm ${status === 'verifying' ? 'bg-blue-50' :
                                status === 'success' ? 'bg-green-50' :
                                    'bg-red-50'
                            }`}>
                            {status === 'verifying' && (
                                <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                            )}
                            {status === 'success' && (
                                <CheckCircle className="w-10 h-10 text-green-600" strokeWidth={1.5} />
                            )}
                            {status === 'error' && (
                                <XCircle className="w-10 h-10 text-red-500" strokeWidth={1.5} />
                            )}
                        </div>

                        {/* Status Messages */}
                        {status === 'verifying' && (
                            <>
                                <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
                                    Verifying Your Email
                                </h1>
                                <p className="text-slate-500 text-base leading-relaxed max-w-[90%] mx-auto">
                                    Please wait while we verify your email address...
                                </p>
                            </>
                        )}

                        {status === 'success' && (
                            <>
                                <h1 className="text-3xl font-bold text-green-600 mb-3 tracking-tight">
                                    Email Verified! 🎉
                                </h1>
                                <p className="text-slate-500 text-base leading-relaxed max-w-[90%] mx-auto mb-6">
                                    Your email has been successfully verified. You now have full access to your account!
                                </p>
                                <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mb-6">
                                    <p className="text-green-700 text-sm font-semibold">
                                        Redirecting to dashboard in {countdown} second{countdown !== 1 ? 's' : ''}...
                                    </p>
                                </div>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                                >
                                    Go to Dashboard Now <ArrowRight className="w-5 h-5" />
                                </button>
                            </>
                        )}

                        {status === 'error' && (
                            <>
                                <h1 className="text-3xl font-bold text-red-600 mb-3 tracking-tight">
                                    Verification Failed
                                </h1>
                                <p className="text-slate-500 text-base leading-relaxed max-w-[90%] mx-auto mb-6">
                                    {errorMessage}
                                </p>
                                <div className="space-y-4">
                                    <button
                                        onClick={() => navigate('/resend-verification')}
                                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                                    >
                                        <Mail className="w-5 h-5" />
                                        Request New Verification Email
                                    </button>
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="w-full px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all"
                                    >
                                        Back to Login
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Help Text */}
            {status === 'error' && (
                <div className="mt-6 text-center">
                    <p className="text-sm text-slate-500">
                        Need help? Contact{' '}
                        <a href="mailto:support@grab.com" className="text-primary-600 hover:underline font-semibold">
                            support@grab.com
                        </a>
                    </p>
                </div>
            )}
        </div>
    );
}
