import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { supabase } from '../supabase';
import { CreditCard, Wallet, Plus, Trash2, Shield, Radio, Loader2 } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { useCart } from '../hooks/useCart';

export default function SavedPaymentsPage() {
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const [loading, setLoading] = useState(true);
    const { toasts, addToast, removeToast } = useToast();

    const [cards, setCards] = useState([
        { id: '1', bankName: 'HDFC Bank', last4: '4589', holderName: 'PRINCE MEWADA' }
    ]);
    const [upis, setUpis] = useState([
        { id: '1', app: 'Google Pay', upiId: 'prince@oksbi' }
    ]);

    const [showCardForm, setShowCardForm] = useState(false);
    const [showUPIForm, setShowUPIForm] = useState(false);
    const [newCard, setNewCard] = useState({ number: '', expiry: '', cvv: '', holderName: '' });
    const [newUPI, setNewUPI] = useState('');

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            navigate('/login');
            return;
        }
        setLoading(false);
    };

    const handleSaveCard = () => {
        if (!newCard.number || !newCard.expiry || !newCard.cvv || !newCard.holderName) {
            addToast('Please fill all card details', 'error');
            return;
        }
        const card = {
            id: Math.random().toString(36).substr(2, 9),
            bankName: 'HDFC Bank', // Simulated
            last4: newCard.number.slice(-4),
            holderName: newCard.holderName.toUpperCase()
        };
        setCards([...cards, card]);
        setNewCard({ number: '', expiry: '', cvv: '', holderName: '' });
        setShowCardForm(false);
        addToast('Card added successfully', 'success');
    };

    const handleSaveUPI = () => {
        if (!newUPI) {
            addToast('Please enter UPI ID', 'error');
            return;
        }
        // Simplified UPI object to match the map structure
        const newUpiItem = {
            id: Math.random().toString(36).substr(2, 9), // Unique ID for React key and removal
            app: 'UPI App',
            upiId: newUPI // The actual UPI ID string
        };
        setUpis([...upis, newUpiItem]);
        setNewUPI('');
        setShowUPIForm(false);
        addToast('UPI ID linked successfully', 'success');
    };

    const handleRemoveCard = (id: string) => {
        setCards(cards.filter(c => c.id !== id));
        addToast('Card removed successfully', 'success');
    };

    const handleRemoveUPI = (id: string) => {
        setUpis(upis.filter(u => u.id !== id));
        addToast('UPI removed successfully', 'success');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-24 md:h-32" />

            <main className="flex-1 py-8 md:py-12">
                <div className="max-w-3xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Payment Methods</h1>
                            <p className="text-gray-500 mt-1">Manage your saved cards and UPI</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        {/* Saved Cards Section */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-primary-600" />
                                Saved Cards
                            </h2>
                            <div className="grid gap-4">
                                {cards.map((card) => (
                                    <div key={card.id} className="relative overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 text-white shadow-lg group">
                                        <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
                                        <div className="relative z-10 flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-white/60 mb-1">Debit Card</p>
                                                <p className="font-bold text-lg tracking-wider">{card.bankName}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="w-10 h-8 bg-yellow-400/20 rounded-md border border-yellow-400/40 relative overflow-hidden backdrop-blur-sm">
                                                    <div className="absolute inset-0 border-r border-yellow-400/30 w-1/2"></div>
                                                    <div className="absolute inset-0 border-b border-yellow-400/30 h-1/2"></div>
                                                </div>
                                                <Shield className="w-6 h-6 text-white/20" />
                                            </div>
                                        </div>
                                        <div className="relative z-10 mt-8 mb-4">
                                            <p className="font-mono text-xl tracking-widest">**** **** **** {card.last4}</p>
                                        </div>
                                        <div className="relative z-10 flex justify-between items-end">
                                            <div>
                                                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">Card Holder</p>
                                                <p className="font-medium">{card.holderName}</p>
                                            </div>
                                            <button
                                                onClick={() => handleRemoveCard(card.id)}
                                                className="p-2 rounded-lg bg-white/10 text-white hover:bg-red-500/20 hover:text-red-400 transition-colors backdrop-blur-sm"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {showCardForm ? (
                                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-bottom-2">
                                        <h3 className="font-bold text-gray-900 mb-4">Add New Card</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-sm font-semibold text-gray-700">Card Number</label>
                                                <input
                                                    type="text"
                                                    maxLength={19}
                                                    placeholder="0000 0000 0000 0000"
                                                    className="w-full mt-1 px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-mono"
                                                    value={newCard.number}
                                                    onChange={e => setNewCard({ ...newCard, number: e.target.value })}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-sm font-semibold text-gray-700">Expiry</label>
                                                    <input
                                                        type="text"
                                                        placeholder="MM/YY"
                                                        maxLength={5}
                                                        className="w-full mt-1 px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-mono"
                                                        value={newCard.expiry}
                                                        onChange={e => setNewCard({ ...newCard, expiry: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-sm font-semibold text-gray-700">CVV</label>
                                                    <input
                                                        type="password"
                                                        maxLength={3}
                                                        placeholder="123"
                                                        className="w-full mt-1 px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-mono"
                                                        value={newCard.cvv}
                                                        onChange={e => setNewCard({ ...newCard, cvv: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-sm font-semibold text-gray-700">Card Holder Name</label>
                                                <input
                                                    type="text"
                                                    placeholder="JOHN DOE"
                                                    className="w-full mt-1 px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all uppercase"
                                                    value={newCard.holderName}
                                                    onChange={e => setNewCard({ ...newCard, holderName: e.target.value })}
                                                />
                                            </div>
                                            <div className="flex gap-3 pt-2">
                                                <button
                                                    onClick={() => setShowCardForm(false)}
                                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSaveCard}
                                                    className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all"
                                                >
                                                    Save Card
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setShowCardForm(true)}
                                        className="flex items-center justify-center gap-2 py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50 transition-all font-medium"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Add New Card
                                    </button>
                                )}
                            </div>
                        </section>

                        {/* Saved UPI Section */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Wallet className="w-5 h-5 text-primary-600" />
                                Saved UPI
                            </h2>
                            <div className="space-y-3">
                                {upis.map((upi) => (
                                    <div key={upi.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                                <Radio className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900">{upi.app}</h3>
                                                <p className="text-sm text-gray-500">{upi.upiId}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveUPI(upi.id)}
                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}

                                {showUPIForm ? (
                                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-bottom-2">
                                        <h3 className="font-bold text-gray-900 mb-4">Link New UPI</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-sm font-semibold text-gray-700">UPI ID</label>
                                                <input
                                                    type="text"
                                                    placeholder="username@bank"
                                                    className="w-full mt-1 px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                                    value={newUPI}
                                                    onChange={e => setNewUPI(e.target.value)}
                                                />
                                            </div>
                                            <div className="flex gap-3 pt-2">
                                                <button
                                                    onClick={() => setShowUPIForm(false)}
                                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSaveUPI}
                                                    className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all"
                                                >
                                                    Link UPI
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setShowUPIForm(true)}
                                        className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50 transition-all font-medium"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Link New UPI ID
                                    </button>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
