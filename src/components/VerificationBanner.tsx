import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, X, Mail } from 'lucide-react';

interface VerificationBannerProps {
    userEmail?: string;
}

export default function VerificationBanner({ userEmail }: VerificationBannerProps) {
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        // Check if user has dismissed the banner before
        const isDismissed = localStorage.getItem('verification-banner-dismissed');
        if (isDismissed === 'true') {
            setDismissed(true);
        }
    }, []);

    const handleDismiss = () => {
        setDismissed(true);
        localStorage.setItem('verification-banner-dismissed', 'true');
    };

    if (dismissed) return null;

    return (
        <div className="bg-amber-50 border-l-4 border-amber-500 px-6 py-4 rounded-lg shadow-sm relative animate-in slide-in-from-top-4 duration-300">
            <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="flex-shrink-0">
                    <AlertCircle className="w-6 h-6 text-amber-600" />
                </div>

                {/* Content */}
                <div className="flex-1">
                    <h3 className="text-amber-900 font-bold text-lg mb-1">
                        Email Verification Required
                    </h3>
                    <p className="text-amber-800 text-sm mb-3">
                        Please verify your email address{userEmail ? ` (${userEmail})` : ''} to access all features and complete your orders.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            to="/resend-verification"
                            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md text-sm"
                        >
                            <Mail className="w-4 h-4" />
                            Resend Verification Email
                        </Link>
                        <button
                            onClick={handleDismiss}
                            className="inline-flex items-center gap-2 bg-white hover:bg-amber-50 text-amber-700 font-semibold px-4 py-2 rounded-lg transition-all border border-amber-200 text-sm"
                        >
                            Remind Me Later
                        </button>
                    </div>
                </div>

                {/* Close Button */}
                <button
                    onClick={handleDismiss}
                    className="flex-shrink-0 text-amber-600 hover:text-amber-800 transition-colors p-1"
                    aria-label="Dismiss"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
