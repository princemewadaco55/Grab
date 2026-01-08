import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, Save, Package, Heart, CreditCard, MapPin, Camera, LogOut, Crown } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';
import { useCart } from '../hooks/useCart';

export default function ProfilePage() {
    const { toasts, addToast, removeToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { itemCount } = useCart();

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        avatar_url: "",
    });

    useEffect(() => {
        fetchUser();
    }, []);

    const fetchUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            navigate('/login');
            return;
        }
        setProfile({
            name: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
            email: user.email || "",
            phone: user.user_metadata?.phone || "",
            avatar_url: user.user_metadata?.avatar_url || "",
        });
        setLoading(false);
    };

    const handleSave = async () => {
        try {
            const { error } = await supabase.auth.updateUser({
                data: {
                    full_name: profile.name,
                    phone: profile.phone
                }
            });

            if (error) throw error;
            setIsEditing(false);
            addToast("Profile updated successfully!", "success");
        } catch (error) {
            addToast("Failed to update profile", "error");
        }
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        try {
            setLoading(true);
            if (!event.target.files || event.target.files.length === 0) {
                setLoading(false);
                return;
            }

            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user');

            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(`${user.id}/${filePath}`, file);

            if (uploadError) throw uploadError;

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(`${user.id}/${filePath}`);

            // Update Profile
            const { error: updateError } = await supabase.auth.updateUser({
                data: { avatar_url: publicUrl }
            });

            if (updateError) throw updateError;

            // Also update the profiles table if exists
            await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);

            setProfile(prev => ({ ...prev, avatar_url: publicUrl }));
            addToast('Profile picture updated!', 'success');
        } catch (error: any) {
            addToast(`Error uploading image: ${error.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const QuickActionCard = ({ icon: Icon, title, desc, to, color }: any) => (
        <Link to={to} className="group bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
            </div>
        </Link>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-32" /> {/* Spacer */}

            <main className="flex-1">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="flex flex-col lg:flex-row gap-8">

                        {/* Left Sidebar - Profile Card */}
                        <div className="lg:w-1/3 flex flex-col gap-6">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col items-center text-center">
                                <div className="relative w-32 h-32 rounded-full bg-primary-50 flex items-center justify-center mb-4 group cursor-pointer ring-4 ring-white shadow-sm">
                                    <span className="text-4xl font-bold text-primary-600 overflow-hidden w-full h-full rounded-full flex items-center justify-center">
                                        {profile.avatar_url ? (
                                            <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            profile.name.charAt(0).toUpperCase()
                                        )}
                                    </span>
                                    {/* Upload Trigger */}
                                    <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <Camera className="w-8 h-8 text-white" />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleImageUpload}
                                            disabled={loading}
                                        />
                                    </label>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-1">{profile.name}</h2>
                                <p className="text-gray-500 mb-6">{profile.email}</p>

                                <button
                                    onClick={handleSignOut}
                                    className="w-full py-2.5 rounded-lg border border-gray-200 text-gray-700 font-medium hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors flex items-center justify-center gap-2"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Sign Out
                                </button>
                            </div>

                            {/* Quick Stats or Info could go here */}
                        </div>

                        {/* Right Content - Details & Quick Actions */}
                        <div className="lg:w-2/3 flex flex-col gap-8">

                            {/* Quick Actions Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <QuickActionCard
                                    icon={Package}
                                    title="My Orders"
                                    desc="Track & manage orders"
                                    to="/orders"
                                    color="bg-blue-500"
                                />
                                <QuickActionCard
                                    icon={Crown}
                                    title="My Subscriptions"
                                    desc="Manage Grab Plus"
                                    to="/subscriptions"
                                    color="bg-amber-500"
                                />
                                <QuickActionCard
                                    icon={Heart}
                                    title="Wishlist"
                                    desc="Your favorite items"
                                    to="/wishlist"
                                    color="bg-rose-500"
                                />
                                <QuickActionCard
                                    icon={MapPin}
                                    title="Addresses"
                                    desc="Manage delivery locations"
                                    to="/addresses"
                                    color="bg-emerald-500"
                                />
                                <QuickActionCard
                                    icon={CreditCard}
                                    title="Payment Methods"
                                    desc="Manage cards & UPI"
                                    to="/saved-cards"
                                    color="bg-violet-500"
                                />
                            </div>

                            {/* Personal Details Form */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                        <User className="w-5 h-5 text-primary-600" />
                                        Personal Information
                                    </h3>
                                    {!isEditing && (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                                        >
                                            Edit Details
                                        </button>
                                    )}
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="text"
                                                    value={profile.name}
                                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                    disabled={!isEditing}
                                                    className={`w-full pl-11 pr-4 py-2.5 rounded-lg border transition-all ${isEditing ? 'border-gray-300 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500' : 'border-gray-200 bg-gray-50 text-gray-600'}`}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                                            <div className="relative">
                                                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="tel"
                                                    value={profile.phone}
                                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                                    disabled={!isEditing}
                                                    placeholder="Add phone number"
                                                    className={`w-full pl-11 pr-4 py-2.5 rounded-lg border transition-all ${isEditing ? 'border-gray-300 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500' : 'border-gray-200 bg-gray-50 text-gray-600'}`}
                                                />
                                            </div>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="email"
                                                    value={profile.email}
                                                    disabled
                                                    className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500"
                                                />
                                            </div>
                                            <p className="text-xs text-gray-400 mt-1.5 ml-1">Email address needs verification to change.</p>
                                        </div>
                                    </div>

                                    {isEditing && (
                                        <div className="pt-4 flex items-center justify-end gap-3 animated-fade-in">
                                            <button
                                                onClick={() => setIsEditing(false)}
                                                className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleSave}
                                                className="px-5 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 shadow-sm shadow-primary-600/30 flex items-center gap-2 transition-transform active:scale-95"
                                            >
                                                <Save className="w-4 h-4" />
                                                Save Changes
                                            </button>
                                        </div>
                                    )}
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
