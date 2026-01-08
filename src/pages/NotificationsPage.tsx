import { useEffect } from 'react';
import { Bell, ShoppingBag, Tag, Shield, Info, Check, Calendar } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useNotificationStore } from '../stores/useNotificationStore';
import type { Notification } from '../stores/useNotificationStore';
import { useCart } from '../hooks/useCart';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

export default function NotificationsPage() {
    const {
        notifications,
        loading,
        fetchNotifications,
        markAsRead,
        markAllAsRead
    } = useNotificationStore();

    const { itemCount } = useCart();

    useEffect(() => {
        fetchNotifications();
    }, []);

    const getIcon = (type: string) => {
        switch (type) {
            case 'order_update': return <ShoppingBag className="w-5 h-5 text-blue-600" />;
            case 'promo': return <Tag className="w-5 h-5 text-green-600" />;
            case 'security': return <Shield className="w-5 h-5 text-red-600" />;
            default: return <Info className="w-5 h-5 text-gray-600" />;
        }
    };

    const getBgColor = (type: string) => {
        switch (type) {
            case 'order_update': return 'bg-blue-100';
            case 'promo': return 'bg-green-100';
            case 'security': return 'bg-red-100';
            default: return 'bg-gray-100';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-32" /> {/* Standard Header Spacer */}

            <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
                <div className="flex flex-col gap-8">
                    {/* Content */}
                    <div className="w-full">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            {/* Header */}
                            <div className="px-6 py-6 border-b border-gray-100 flex items-center justify-between bg-white">
                                <div>
                                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        <Bell className="w-5 h-5 text-primary-600" />
                                        All Notifications
                                    </h1>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Stay updated with your latest orders and offers
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => markAllAsRead()}
                                        className="text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <Check className="w-4 h-4" />
                                        Mark all read
                                    </button>
                                </div>
                            </div>

                            {/* List */}
                            <div className="divide-y divide-gray-50 min-h-[400px]">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center h-64">
                                        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
                                        <p className="text-gray-400">Loading notifications...</p>
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-center">
                                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                            <Bell className="w-10 h-10 text-gray-300" />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-1">No notifications yet</h3>
                                        <p className="text-gray-500 max-w-xs">
                                            We'll notify you when you have order updates or exclusive offers.
                                        </p>
                                        <Link to="/" className="mt-6 btn btn-primary py-2.5 px-6">
                                            Start Shopping
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-50">
                                        {notifications.map((notification: Notification) => (
                                            <div
                                                key={notification.id}
                                                className={`p-6 hover:bg-gray-50 transition-colors group relative ${!notification.is_read ? 'bg-blue-50/40' : ''}`}
                                            >
                                                <div className="flex gap-4">
                                                    {/* Icon */}
                                                    <div className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center ${getBgColor(notification.type)}`}>
                                                        {getIcon(notification.type)}
                                                    </div>

                                                    {/* Content */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-4 mb-1">
                                                            <h3 className={`text-base font-semibold ${!notification.is_read ? 'text-gray-900' : 'text-gray-700'}`}>
                                                                {notification.title}
                                                            </h3>
                                                            <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap">
                                                                <Calendar className="w-3 h-3" />
                                                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                                            </span>
                                                        </div>

                                                        <p className="text-gray-600 text-sm leading-relaxed mb-3">
                                                            {notification.message}
                                                        </p>

                                                        <div className="flex items-center gap-4">
                                                            {notification.link && (
                                                                <Link
                                                                    to={notification.link}
                                                                    onClick={() => markAsRead(notification.id)}
                                                                    className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 group-hover:underline"
                                                                >
                                                                    View Details
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                                    </svg>
                                                                </Link>
                                                            )}

                                                            {!notification.is_read && (
                                                                <button
                                                                    onClick={() => markAsRead(notification.id)}
                                                                    className="text-xs font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1"
                                                                >
                                                                    <Check className="w-3.5 h-3.5" />
                                                                    Mark read
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
