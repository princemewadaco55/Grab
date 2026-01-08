import { Bell, Check, ExternalLink } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNotificationStore } from '../stores/useNotificationStore';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const {
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        subscribe
    } = useNotificationStore();

    useEffect(() => {
        fetchNotifications();

        let unsubscribeFn: (() => void) | undefined;

        const setupSubscription = async () => {
            unsubscribeFn = await subscribe();
        };

        setupSubscription();

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            if (unsubscribeFn) {
                unsubscribeFn();
            }
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleNotificationClick = async (id: string) => {
        await markAsRead(id);
        setIsOpen(false);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'order_update': return '🛒';
            case 'promo': return '🎁';
            case 'account': return '👤';
            case 'security': return '🛡️';
            default: return '🔔';
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                title="Notifications"
            >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-white shadow-sm">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden transform origin-top-right transition-all animate-in fade-in zoom-in duration-200">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                        <h3 className="font-bold text-gray-900">Notifications</h3>
                        <div className="flex gap-2">
                            {unreadCount > 0 && (
                                <button
                                    onClick={() => markAllAsRead()}
                                    className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                                >
                                    Mark all read
                                </button>
                            )}
                            <Link
                                to="/notifications"
                                onClick={() => setIsOpen(false)}
                                className="text-xs font-semibold text-gray-500 hover:text-gray-700"
                            >
                                View all
                            </Link>
                        </div>
                    </div>

                    {/* List */}
                    <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="py-12 text-center text-gray-500">
                                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <Bell className="w-8 h-8 text-gray-300" />
                                </div>
                                <p className="text-sm font-medium">No notifications yet</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {notifications.map((n) => (
                                    <div
                                        key={n.id}
                                        className={`p-4 hover:bg-gray-50 transition-colors relative group ${!n.is_read ? 'bg-blue-50/30' : ''}`}
                                    >
                                        <div className="flex gap-3">
                                            <div className="flex-shrink-0 text-xl">
                                                {getIcon(n.type)}
                                            </div>

                                            <div className="flex-1 space-y-1">
                                                <div className="flex justify-between items-start gap-2">
                                                    <p className={`text-sm leading-snug ${!n.is_read ? 'font-bold text-gray-900' : 'text-gray-700'}`}>
                                                        {n.title}
                                                    </p>
                                                    {!n.is_read && (
                                                        <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                                                    {n.message}
                                                </p>
                                                <div className="flex items-center justify-between pt-1">
                                                    <span className="text-[10px] font-medium text-gray-400">
                                                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                                                    </span>
                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {n.link && (
                                                            <Link
                                                                to={n.link}
                                                                onClick={() => handleNotificationClick(n.id)}
                                                                className="text-[10px] font-bold text-primary-600 hover:underline flex items-center gap-0.5"
                                                            >
                                                                Details <ExternalLink className="w-3 h-3" />
                                                            </Link>
                                                        )}
                                                        {!n.is_read && (
                                                            <button
                                                                onClick={() => markAsRead(n.id)}
                                                                className="text-[10px] font-bold text-gray-400 hover:text-gray-600 flex items-center gap-0.5"
                                                                title="Mark as read"
                                                            >
                                                                Read <Check className="w-3 h-3" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
                        <Link
                            to="/notifications"
                            onClick={() => setIsOpen(false)}
                            className="text-xs font-bold text-gray-600 hover:text-primary-600 transition-colors uppercase tracking-wider"
                        >
                            View all notifications
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
