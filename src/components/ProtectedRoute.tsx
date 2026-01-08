import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
    requireVerifiedEmail?: boolean;
}

export default function ProtectedRoute({ children, allowedRoles, requireVerifiedEmail = false }: ProtectedRouteProps) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            navigate('/login');
            setLoading(false);
            return;
        }

        // Check user role from metadata
        const userRole = session.user.user_metadata.role || 'customer';

        // If specific roles are allowed, check authorization
        if (allowedRoles && allowedRoles.length > 0) {
            if (!allowedRoles.includes(userRole)) {

                // Redirect unauthorized users based on their actual role
                if (userRole === 'admin') navigate('/admin');
                else if (userRole === 'delivery') navigate('/delivery');
                else navigate('/home');

                setLoading(false);
                return;
            }
        }

        // Check email verification if required
        if (requireVerifiedEmail && !session.user.email_confirmed_at) {
            console.log('Email verification required but user is not verified');
            // Store the intended destination
            sessionStorage.setItem('redirect_after_verification', window.location.pathname);
            navigate('/resend-verification');
            setLoading(false);
            return;
        }

        setAuthenticated(true);
        setLoading(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin h-12 w-12 border-4 border-primary-600 rounded-full border-t-transparent" />
            </div>
        );
    }

    if (!authenticated) {
        return null;
    }

    return <>{children}</>;
}
