import AdminLayout from '../components/AdminLayout';
import { useEffect, useState } from 'react';
import { Search, Mail, ShoppingBag } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface User {
    id: string;
    email: string;
    created_at: string;
    user_metadata?: {
        full_name?: string;
    };
}

export default function AdminUsersPage() {
    const [users] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        // Note: Getting all users requires admin API access
        // This is a placeholder - you'll need to implement proper user fetching
        // For now, we'll show a message
        setLoading(false);
        addToast('User management requires admin API setup', 'info');
    };

    const filteredUsers = users.filter(user =>
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AdminLayout>
            <div className="space-y-8 p-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Users</h1>
                    <p className="text-base text-gray-500">Manage registered users</p>
                </div>

                {/* Search */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] p-6 border border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search users by email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 h-14 rounded border-2 border-gray-200 focus:border-[#2874f0] outline-none text-base"
                        />
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-10 w-10 border-3 border-[#2874f0] rounded-full border-t-transparent" />
                        </div>
                    ) : users.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <ShoppingBag size={48} className="mb-4 text-gray-300" />
                            <p className="text-lg font-semibold text-gray-900 mb-2">User Management Coming Soon</p>
                            <p className="text-sm text-gray-500 max-w-md text-center">
                                User management requires admin API setup in Supabase.
                                You can view users in the Supabase dashboard for now.
                            </p>
                            <a
                                href="https://supabase.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 px-8 py-4 bg-[#2874f0] text-white rounded font-semibold text-base uppercase hover:shadow-lg transition-shadow"
                            >
                                Open Supabase Dashboard
                            </a>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">User</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Email</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Joined</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="border-t border-gray-100 hover:bg-gray-50">
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#2874f0] font-semibold">
                                                        {user.email?.[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-base text-gray-900">{user.user_metadata?.full_name || 'User'}</p>
                                                        <p className="text-sm text-gray-500">ID: {user.id.slice(0, 8)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-2">
                                                    <Mail size={16} className="text-gray-400" />
                                                    <span className="text-base text-gray-600">{user.email}</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6 text-base text-gray-600">
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="py-5 px-6">
                                                <button className="px-6 py-3 rounded bg-blue-50 text-[#2874f0] font-semibold text-base hover:bg-blue-100 transition-colors">
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
