import { useState, useEffect } from 'react';
import { User, Mail, Phone, Save, Camera } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';
import AccountLayout from '../components/AccountLayout';

export default function ProfilePage() {
    const { toasts, addToast, removeToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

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
        if (!user) return;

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
            window.location.reload(); // Reload to update sidebar avatar immediately
            addToast('Profile picture updated!', 'success');
        } catch (error: any) {
            addToast(`Error uploading image: ${error.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <AccountLayout>
                <div className="h-96 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-gray-900 border-t-transparent rounded-full animate-spin" />
                </div>
            </AccountLayout>
        );
    }

    return (
        <AccountLayout>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
                        <p className="text-gray-500 text-sm mt-1">Manage your personal information and account security.</p>
                    </div>
                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="inline-flex items-center justify-center px-4 py-2 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-black transition-all shadow-lg shadow-gray-900/10"
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                <div className="p-8">
                    {/* Avatar Section */}
                    <div className="mb-10 flex flex-col sm:flex-row items-center gap-8">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-50 flex items-center justify-center">
                                {profile.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-4xl font-bold text-gray-300">{profile.name.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <label className="absolute bottom-0 right-0 p-2.5 bg-blue-600 text-white rounded-full shadow-lg cursor-pointer hover:bg-blue-700 transition-all hover:scale-110 active:scale-95">
                                <Camera className="w-5 h-5" />
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageUpload}
                                    disabled={loading}
                                />
                            </label>
                        </div>
                        <div className="text-center sm:text-left">
                            <h3 className="text-lg font-bold text-gray-900">Profile Photo</h3>
                            <p className="text-gray-500 text-sm mt-1 max-w-xs">
                                We recommend an image of at least 300x300px.
                            </p>
                        </div>
                    </div>

                    {/* Form Section */}
                    <div className="space-y-6 max-w-3xl">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-900">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                        disabled={!isEditing}
                                        className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none transition-all ${isEditing
                                                ? 'bg-white border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                                                : 'bg-gray-50 border-transparent text-gray-500'
                                            }`}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-900">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="tel"
                                        value={profile.phone}
                                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                        disabled={!isEditing}
                                        placeholder="Add phone number"
                                        className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none transition-all ${isEditing
                                                ? 'bg-white border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                                                : 'bg-gray-50 border-transparent text-gray-500'
                                            }`}
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-2">
                                <label className="text-sm font-semibold text-gray-900">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="email"
                                        value={profile.email}
                                        disabled
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-transparent bg-gray-50 text-gray-400 cursor-not-allowed"
                                    />
                                </div>
                                <p className="text-xs text-gray-400 flex items-center gap-1">
                                    Please contact support to change your email address.
                                </p>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                                <button
                                    onClick={handleSave}
                                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    Save Changes
                                </button>
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-6 py-3 text-gray-600 font-semibold hover:bg-gray-50 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AccountLayout>
    );
}
