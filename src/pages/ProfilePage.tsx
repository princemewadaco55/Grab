import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { User, Mail, Phone, MapPin, Shield, Camera, Save, ChevronRight, Package, Clock, Heart, LogOut } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';


export default function ProfilePage() {
    const { toasts, addToast, removeToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "+91 98765 43210",
        address: "123 Luxury Lane, Bandra West, Mumbai, MH - 400050",
    });

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setProfile((p: any) => ({
                ...p,
                name: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
                email: user.email || ""
            }));
            setLoading(false);
        };
        fetchUser();
    }, [navigate]);

    const handleSave = () => {
        setIsEditing(false);
        addToast("Profile updated successfully!", "success");
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        addToast("Logged out successfully", "info");
        navigate('/');
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-mesh">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 py-12 md:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid gap-12 lg:grid-cols-4">
                        {/* Sidebar (Consistent with Dashboard) */}
                        <aside className="lg:col-span-1 space-y-4">
                            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 overflow-hidden relative group">
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className="mb-4 h-24 w-24 rounded-full bg-mesh-vibrant flex items-center justify-center text-white shadow-xl relative group-hover:scale-105 transition-transform overflow-hidden">
                                        <User size={40} />
                                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                                            <Camera size={24} />
                                        </div>
                                    </div>
                                    <h2 className="text-xl font-black text-gray-900 mb-1">{profile.name}</h2>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{profile.email}</p>
                                </div>
                                <div className="absolute top-0 right-0 h-32 w-32 bg-primary-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            </div>

                            <nav className="bg-white rounded-[32px] p-4 shadow-sm border border-gray-100 space-y-2">
                                <Link to="/dashboard" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Package size={18} />
                                    Dashboard
                                </Link>
                                <Link to="/profile" className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-primary-50 text-primary-600 font-black text-xs uppercase tracking-widest transition-all">
                                    <User size={18} />
                                    Profile Settings
                                </Link>
                                <Link to="/orders" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Clock size={18} />
                                    Order History
                                </Link>
                                <Link to="/wishlist" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Heart size={18} />
                                    My Wishlist
                                </Link>
                                <div className="pt-4 mt-4 border-t border-gray-50">
                                    <button onClick={handleLogout} className="flex w-full items-center gap-3 px-6 py-4 rounded-2xl text-red-400 font-bold text-xs uppercase tracking-widest hover:bg-red-50 transition-all text-left">
                                        <LogOut size={18} />
                                        Sign Out
                                    </button>
                                </div>
                            </nav>
                        </aside>

                        {/* Profile Settings Content */}
                        <div className="lg:col-span-3 space-y-8">
                            <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-8 py-8 border-b border-gray-50 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Profile Settings</h3>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Manage your account information</p>
                                    </div>
                                    {!isEditing ? (
                                        <button onClick={() => setIsEditing(true)} className="px-8 py-3 rounded-2xl border-2 border-primary-100 text-primary-600 font-black text-xs uppercase tracking-widest hover:bg-primary-50 transition-all">
                                            Edit Profile
                                        </button>
                                    ) : (
                                        <div className="flex gap-4">
                                            <button onClick={() => setIsEditing(false)} className="px-8 py-3 rounded-2xl border-2 border-gray-100 text-gray-400 font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all">
                                                Cancel
                                            </button>
                                            <button onClick={handleSave} className="px-8 py-3 rounded-2xl bg-primary-600 text-white font-black text-xs uppercase tracking-widest shadow-lg hover:bg-primary-700 transition-all flex items-center gap-2">
                                                <Save size={16} />
                                                Save Changes
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="p-8 space-y-8">
                                    <div className="grid gap-8 md:grid-cols-2">
                                        <div className="space-y-3">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                                <User size={14} className="text-primary-500" />
                                                Full Name
                                            </label>
                                            {isEditing ? (
                                                <input className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-900">{profile.name}</p>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                                <Mail size={14} className="text-primary-500" />
                                                Email Address
                                            </label>
                                            {isEditing ? (
                                                <input className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-900">{profile.email}</p>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                                <Phone size={14} className="text-primary-500" />
                                                Phone Number
                                            </label>
                                            {isEditing ? (
                                                <input className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-900">{profile.phone}</p>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                                <MapPin size={14} className="text-primary-500" />
                                                Primary Address
                                            </label>
                                            {isEditing ? (
                                                <input className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-900 leading-relaxed">{profile.address}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Security Section */}
                                    <div className="pt-8 border-t border-gray-50">
                                        <h4 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-3">
                                            <Shield className="text-green-500" />
                                            Security & Privacy
                                        </h4>
                                        <div className="grid gap-4">
                                            <div className="flex items-center justify-between p-6 rounded-3xl bg-gray-50 group hover:bg-white hover:shadow-md transition-all cursor-pointer">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-gray-400 group-hover:text-primary-500 transition-colors shadow-sm">
                                                        <Shield size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900">Two-Factor Authentication</p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Recommended for extra security</p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary-500">Enable</span>
                                            </div>
                                            <div className="flex items-center justify-between p-6 rounded-3xl bg-gray-50 group hover:bg-white hover:shadow-md transition-all cursor-pointer">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-gray-400 group-hover:text-primary-500 transition-colors shadow-sm">
                                                        <Shield size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900">Change Password</p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Update your login security</p>
                                                    </div>
                                                </div>
                                                <ChevronRight size={20} className="text-gray-300 group-hover:text-primary-500 transition-colors" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
