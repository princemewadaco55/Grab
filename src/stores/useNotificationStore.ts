import { create } from 'zustand';
import { supabase } from '../supabase';
import { toast } from 'react-hot-toast';

export interface Notification {
    id: string;
    type: 'order_update' | 'promo' | 'account' | 'security';
    title: string;
    message: string;
    link?: string;
    is_read: boolean;
    created_at: string;
}

interface NotificationStore {
    notifications: Notification[];
    unreadCount: number;
    loading: boolean;

    // Actions
    fetchNotifications: () => Promise<void>;
    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    addNotification: (notification: Notification) => void;
    subscribe: () => Promise<() => void>;
    unsubscribe: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
    notifications: [],
    unreadCount: 0,
    loading: false,

    fetchNotifications: async () => {
        set({ loading: true });
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            set({ notifications: [], unreadCount: 0, loading: false });
            return;
        }

        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(50);

        if (!error && data) {
            set({
                notifications: data,
                unreadCount: data.filter(n => !n.is_read).length
            });
        }
        set({ loading: false });
    },

    markAsRead: async (id: string) => {
        const { notifications } = get();
        const updated = notifications.map(n => n.id === id ? { ...n, is_read: true } : n);

        set({
            notifications: updated,
            unreadCount: updated.filter(n => !n.is_read).length
        });

        await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id);
    },

    markAllAsRead: async () => {
        const { notifications } = get();
        const updated = notifications.map(n => ({ ...n, is_read: true }));

        set({ notifications: updated, unreadCount: 0 });

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('user_id', user.id)
                .eq('is_read', false);
        }
    },

    addNotification: (n: Notification) => {
        set(state => ({
            notifications: [n, ...state.notifications],
            unreadCount: state.unreadCount + 1
        }));
    },

    subscribe: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return () => { };

        const channel = supabase
            .channel(`notifications:${user.id}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${user.id}`
                },
                (payload) => {
                    const newNotification = payload.new as Notification;
                    get().addNotification(newNotification);

                    // Trigger Toast
                    toast(newNotification.title, {
                        icon: '🔔',
                        duration: 4000,
                        position: 'bottom-right'
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    },

    unsubscribe: () => {
        supabase.removeAllChannels();
    }
}));
