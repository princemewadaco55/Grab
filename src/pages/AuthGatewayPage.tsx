import { Link } from 'react-router-dom';
import { ShoppingBag, Shield, Truck, ArrowLeft } from 'lucide-react';

export default function AuthGatewayPage() {
    const roles = [
        {
            id: 'customer',
            title: 'Customer',
            description: 'Shop millions of products, track orders, and manage your account',
            icon: ShoppingBag,
            link: '/auth/customer',
            linkText: 'Login / Sign Up',
            bgColor: 'bg-blue-50',
            iconColor: 'text-blue-600',
            buttonColor: 'text-blue-600 hover:text-blue-700',
        },
        {
            id: 'admin',
            title: 'Admin',
            description: 'Manage inventory, orders, customers, and view analytics',
            icon: Shield,
            link: '/auth/admin',
            linkText: 'Access Dashboard',
            bgColor: 'bg-green-50',
            iconColor: 'text-green-600',
            buttonColor: 'text-green-600 hover:text-green-700',
        },
        {
            id: 'delivery',
            title: 'Delivery',
            description: 'View assigned routes, manage deliveries, and track earnings',
            icon: Truck,
            link: '/auth/delivery',
            linkText: 'Fleet Access',
            bgColor: 'bg-orange-50',
            iconColor: 'text-orange-600',
            buttonColor: 'text-orange-600 hover:text-orange-700',
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
            <div className="max-w-6xl w-full">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-black text-gray-900 mb-3">
                        GrabPortal
                    </h1>
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-8">
                        Secure Access Gateway
                    </p>
                    <p className="text-gray-600 text-lg">
                        Select your role to continue
                    </p>
                </div>

                {/* Role Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    {roles.map((role) => {
                        const Icon = role.icon;
                        return (
                            <Link
                                key={role.id}
                                to={role.link}
                                className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all p-8 flex flex-col items-center text-center group cursor-pointer"
                            >
                                {/* Icon */}
                                <div className={`w-20 h-20 ${role.bgColor} rounded-2xl flex items-center justify-center mb-6`}>
                                    <Icon className={`w-10 h-10 ${role.iconColor}`} />
                                </div>

                                {/* Title */}
                                <h2 className="text-2xl font-bold text-gray-900 mb-3">
                                    {role.title}
                                </h2>

                                {/* Description */}
                                <p className="text-gray-600 text-sm mb-8 flex-1">
                                    {role.description}
                                </p>

                                {/* Link Visual Indicator */}
                                <span
                                    className={`font-semibold ${role.buttonColor} transition-colors flex items-center gap-2`}
                                >
                                    {role.linkText}
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </span>
                            </Link>
                        );
                    })}
                </div>

                {/* Back to Store */}
                <div className="text-center">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Store
                    </Link>
                </div>
            </div>
        </div>
    );
}
