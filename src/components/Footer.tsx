import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
    const links = {
        shop: [
            { name: 'All Products', path: '/category/all' },
            { name: 'New Arrivals', path: '/category/new' },
            { name: 'Best Sellers', path: '/category/popular' },
            { name: 'Deals', path: '/search?q=deals' },
        ],
        support: [
            { name: 'Help Center', path: '/help' },
            { name: 'Track Order', path: '/orders' },
            { name: 'Shipping Info', path: '/shipping' },
            { name: 'Returns', path: '/returns' },
        ],
        company: [
            { name: 'About Us', path: '/about' },
            { name: 'Careers', path: '/careers' },
            { name: 'Contact', path: '/contact' },
            { name: 'Blog', path: '/blog' },
        ],
    };

    return (
        <footer className="bg-gray-900 text-white mt-auto">
            {/* Main Footer */}
            <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-16">
                    {/* Brand Column */}
                    <div className="col-span-2 sm:col-span-2 lg:col-span-2">
                        <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg">
                                <span className="text-white font-extrabold text-lg sm:text-xl">G</span>
                            </div>
                            <span className="font-extrabold text-xl sm:text-2xl tracking-tight">Grab</span>
                        </Link>
                        <p className="text-gray-400 text-sm leading-relaxed mb-5 max-w-xs">
                            Your ultimate destination for quality products at unbeatable prices.
                        </p>

                        {/* Contact Info */}
                        <div className="space-y-2 mb-5 text-sm">
                            <a href="mailto:support@grab.com" className="flex items-center gap-2.5 text-gray-400 hover:text-white transition-colors">
                                <Mail className="w-4 h-4 text-primary-400 flex-shrink-0" />
                                <span>support@grab.com</span>
                            </a>
                            <a href="tel:+911800123456" className="flex items-center gap-2.5 text-gray-400 hover:text-white transition-colors">
                                <Phone className="w-4 h-4 text-primary-400 flex-shrink-0" />
                                <span>1800-123-4567</span>
                            </a>
                            <div className="flex items-center gap-2.5 text-gray-400">
                                <MapPin className="w-4 h-4 text-primary-400 flex-shrink-0" />
                                <span>Mumbai, India</span>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="flex gap-2">
                            {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                                <a
                                    key={i}
                                    href="#"
                                    className="w-8 h-8 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors"
                                >
                                    <Icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Shop Links */}
                    <div>
                        <h4 className="font-semibold text-sm sm:text-base mb-3 sm:mb-4">Shop</h4>
                        <ul className="space-y-2">
                            {links.shop.map((link) => (
                                <li key={link.name}>
                                    <Link to={link.path} className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support Links */}
                    <div>
                        <h4 className="font-semibold text-sm sm:text-base mb-3 sm:mb-4">Support</h4>
                        <ul className="space-y-2">
                            {links.support.map((link) => (
                                <li key={link.name}>
                                    <Link to={link.path} className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company Links */}
                    <div>
                        <h4 className="font-semibold text-sm sm:text-base mb-3 sm:mb-4">Company</h4>
                        <ul className="space-y-2">
                            {links.company.map((link) => (
                                <li key={link.name}>
                                    <Link to={link.path} className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
                        <p className="text-gray-500 text-xs sm:text-sm">
                            © {new Date().getFullYear()} Grab. All rights reserved.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm">
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Cookies</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
