import AdminLayout from '../components/AdminLayout';
import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Gift, Plus, Copy } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function AdminGiftCardsPage() {
    const [giftCards, setGiftCards] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const { toasts, addToast, removeToast } = useToast();

    // Generation Form
    const [amount, setAmount] = useState('1000');
    const [quantity, setQuantity] = useState('1');
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        loadGiftCards();
    }, []);

    const loadGiftCards = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('gift_cards')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.log('Error loading logs:', error);
        } else {
            setGiftCards(data || []);
        }
        setLoading(false);
    };

    const generateCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        // Format: GC-XXXX-XXXX-XXXX
        const segment = () => Array(4).fill(0).map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
        return `GC-${segment()}-${segment()}-${segment()}`;
    };

    const generatePin = () => {
        // 6 digit pin
        return Math.floor(100000 + Math.random() * 900000).toString();
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setGenerating(true);

        const qty = parseInt(quantity);
        const val = parseFloat(amount);
        const cards = [];

        for (let i = 0; i < qty; i++) {
            cards.push({
                code: generateCode(),
                pin: generatePin(),
                amount: val,
                is_claimed: false
            });
        }

        const { data, error } = await supabase
            .from('gift_cards')
            .insert(cards)
            .select();

        if (error) {
            addToast(`Error generating cards: ${error.message}`, 'error');
        } else {
            addToast(`${qty} Gift Cards generated successfully`, 'success');
            setGiftCards([...(data || []), ...giftCards]);
            setShowForm(false);
        }
        setGenerating(false);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        addToast('Copied to clipboard', 'success');
    };

    return (
        <AdminLayout>
            <div className="space-y-8 p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Gift Cards</h1>
                        <p className="text-base text-gray-500">Generate and manage digital gift cards.</p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-[#2874f0] text-white px-6 py-3 h-14 rounded font-semibold text-base flex items-center gap-3 shadow-md hover:shadow-lg transition-shadow"
                    >
                        <Plus size={20} />
                        Generate New
                    </button>
                </div>

                {/* Generator Form */}
                {showForm && (
                    <div className="bg-white p-8 rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 uppercase mb-6">Generate Gift Cards</h3>
                        <form onSubmit={handleGenerate}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Amount (₹)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                        value={amount}
                                        onChange={e => setAmount(e.target.value)}
                                        min="1"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Quantity</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                        value={quantity}
                                        onChange={e => setQuantity(e.target.value)}
                                        min="1"
                                        max="50"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={generating}
                                    className="bg-[#2874f0] text-white px-8 py-3 h-14 rounded text-base font-semibold shadow-md uppercase disabled:opacity-50"
                                >
                                    {generating ? 'Generating...' : 'Generate Cards'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="bg-white border-2 border-gray-200 text-gray-700 px-8 py-3 h-14 rounded text-base font-semibold uppercase hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* List */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center p-16">
                            <div className="animate-spin h-10 w-10 border-3 border-[#2874f0] rounded-full border-t-transparent" />
                        </div>
                    ) : giftCards.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-16 text-center">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                                <Gift size={36} className="text-[#2874f0]" />
                            </div>
                            <p className="text-xl font-semibold text-gray-900">No Gift Cards generated</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Code</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">PIN</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Amount</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Status</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Date</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {giftCards.map((card) => (
                                        <tr key={card.id} className="hover:bg-gray-50 group">
                                            <td className="py-5 px-6 font-mono font-bold text-gray-800">
                                                {card.code}
                                            </td>
                                            <td className="py-5 px-6 font-mono text-gray-600">
                                                {card.pin}
                                            </td>
                                            <td className="py-5 px-6 font-bold text-gray-900">
                                                ₹{card.amount}
                                            </td>
                                            <td className="py-5 px-6">
                                                {card.is_claimed ? (
                                                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Claimed</span>
                                                ) : (
                                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Active</span>
                                                )}
                                            </td>
                                            <td className="py-5 px-6 text-sm text-gray-500">
                                                {new Date(card.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="py-5 px-6 text-right">
                                                <button
                                                    onClick={() => copyToClipboard(`Code: ${card.code}\nPIN: ${card.pin}`)}
                                                    className="p-2 hover:bg-gray-100 text-gray-500 hover:text-primary-600 rounded transition-colors"
                                                    title="Copy Details"
                                                >
                                                    <Copy size={18} />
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
