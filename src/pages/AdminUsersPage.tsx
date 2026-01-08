import { useState, useEffect } from 'react';
import { Search, User, ShieldAlert, CheckCircle, XCircle, Filter } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { fetchUsers, updateUserStatus } from '../services/adminService';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface Profile {
    id: string;
    email: string;
    full_name: string;
    role: string;
    status: string;
    is_banned: boolean;
    created_at: string;
    subscription_tier?: string;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await fetchUsers();
            setUsers(data);
        } catch (error) {
            addToast('Error loading users', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleBan = async (userId: string, currentBanned: boolean) => {
        try {
            const newBannedState = !currentBanned;
            await updateUserStatus(userId, {
                is_banned: newBannedState,
                status: newBannedState ? 'banned' : 'active'
            });

            setUsers(users.map(u =>
                u.id === userId ? { ...u, is_banned: newBannedState, status: newBannedState ? 'banned' : 'active' } : u
            ));

            addToast(`User ${newBannedState ? 'banned' : 'unbanned'} successfully`, 'success');
        } catch (error) {
            addToast('Error updating user status', 'error');
        }
    };

    const handleChangeRole = async (userId: string, newRole: string) => {
        try {
            await updateUserStatus(userId, { role: newRole });
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
            addToast(`Role updated to ${newRole}`, 'success');
        } catch (error) {
            addToast('Error updating role', 'error');
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'admin':
                return <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Admin</span>;
            case 'delivery':
                return <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Delivery</span>;
            default:
                return <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Customer</span>;
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">User Management</h2>
                    <p className="text-slate-500 text-lg mt-1">Manage platform users, roles, and status</p>
                </div>

                {/* Filters Row */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all shadow-soft"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="px-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all shadow-soft min-w-[150px]"
                        >
                            <option value="all">All Roles</option>
                            <option value="customer">Customers</option>
                            <option value="delivery">Delivery</option>
                            <option value="admin">Admins</option>
                        </select>
                        <button
                            onClick={loadUsers}
                            className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-soft"
                        >
                            <Filter className="w-5 h-5 text-slate-600" />
                        </button>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-3xl shadow-soft border border-slate-100/50 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-8 w-8 border-3 border-primary-500 rounded-full border-t-transparent" />
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                            <User size={48} className="mb-4 text-slate-200" />
                            <p className="text-lg font-semibold text-slate-900">No users found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold shrink-0">
                                                        {user.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-900 truncate">{user.full_name || 'Anonymous'}</p>
                                                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                {getRoleBadge(user.role)}
                                            </td>
                                            <td className="px-6 py-5">
                                                {user.is_banned ? (
                                                    <div className="flex items-center gap-1.5 text-red-600 font-semibold text-sm">
                                                        <ShieldAlert className="w-4 h-4" />
                                                        Banned
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5 text-green-600 font-semibold text-sm">
                                                        <CheckCircle className="w-4 h-4" />
                                                        Active
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-5 text-sm text-slate-500">
                                                {new Date(user.created_at).toLocaleDateString('en-IN', {
                                                    day: 'numeric', month: 'short', year: 'numeric'
                                                })}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <select
                                                        value={user.role}
                                                        onChange={(e) => handleChangeRole(user.id, e.target.value)}
                                                        className="text-xs px-2 py-1 bg-slate-100 border border-slate-200 rounded-lg outline-none focus:border-primary-500"
                                                    >
                                                        <option value="customer">Customer</option>
                                                        <option value="delivery">Delivery</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                    <button
                                                        onClick={() => handleToggleBan(user.id, user.is_banned)}
                                                        className={`p-2 rounded-xl border transition-all ${user.is_banned
                                                            ? 'border-green-100 bg-green-50 text-green-600 hover:bg-green-100'
                                                            : 'border-red-100 bg-red-50 text-red-600 hover:bg-red-100'
                                                            }`}
                                                        title={user.is_banned ? "Unban User" : "Ban User"}
                                                    >
                                                        {user.is_banned ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                                                    </button>
                                                </div>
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
