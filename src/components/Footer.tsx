import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone } from 'lucide-react';

export default function Footer() {
    const links = {
        shop: [
            { name: 'New Arrivals', path: '/category/new' },
            { name: 'Best Sellers', path: '/category/popular' },
            { name: 'Deals & Discounts', path: '/search?q=deals' },
            { name: 'Electronics', path: '/category/electronics' },
            { name: 'Fashion', path: '/category/fashion' },
        ],
        support: [
            { name: 'Help Center', path: '/help' },
            { name: 'Order Status', path: '/orders' },
            { name: 'Returns & Warranty', path: '/returns' },
            { name: 'Contact Us', path: '/contact' },
            { name: 'Feedback', path: '/feedback' },
        ],
        legal: [
            { name: 'Privacy Policy', path: '/privacy' },
            { name: 'Terms of Service', path: '/terms' },
            { name: 'Cookie Policy', path: '/cookies' },
        ],
    };

    return (
        <footer className="bg-slate-950 text-white mt-auto border-t border-slate-900">
            {/* Main Footer Content */}
            <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-8">
                    {/* Brand Column */}
                    <div className="space-y-6">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:scale-105 transition-transform">
                                <span className="text-white font-black text-xl">G</span>
                            </div>
                            <span className="font-black text-2xl tracking-tighter text-white">Grab</span>
                        </Link>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                            Your ultimate destination for premium products at unbeatable prices. Experience the future of shopping today.
                        </p>

                        <div className="flex gap-4 pt-2">
                            {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                                <a
                                    key={i}
                                    href="#"
                                    className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white transition-all duration-300 hover:-translate-y-1"
                                >
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Shop Links */}
                    <div>
                        <h4 className="font-bold text-white mb-6">Shop Highlights</h4>
                        <ul className="space-y-3">
                            {links.shop.map((link) => (
                                <li key={link.name}>
                                    <Link to={link.path} className="text-slate-400 hover:text-blue-400 text-sm font-medium transition-colors flex items-center gap-1 group">
                                        <span className="w-0 group-hover:w-2 h-0.5 bg-blue-500 transition-all duration-300"></span>
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support Links */}
                    <div>
                        <h4 className="font-bold text-white mb-6">Customer Care</h4>
                        <ul className="space-y-3">
                            {links.support.map((link) => (
                                <li key={link.name}>
                                    <Link to={link.path} className="text-slate-400 hover:text-blue-400 text-sm font-medium transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-8 space-y-3">
                            <a href="mailto:support@grab.com" className="flex items-center gap-3 text-slate-400 hover:text-white text-sm transition-colors">
                                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center">
                                    <Mail size={14} />
                                </div>
                                support@grab.com
                            </a>
                            <a href="tel:+911800123456" className="flex items-center gap-3 text-slate-400 hover:text-white text-sm transition-colors">
                                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center">
                                    <Phone size={14} />
                                </div>
                                1800-123-4567
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-slate-900 bg-black/20">
                <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-xs sm:text-sm font-medium">
                        © {new Date().getFullYear()} Grab Inc. All rights reserved. Mumbai, India.
                    </p>
                    <div className="flex gap-6 text-xs sm:text-sm font-medium">
                        {links.legal.map((link) => (
                            <Link key={link.name} to={link.path} className="text-slate-500 hover:text-white transition-colors">
                                {link.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
