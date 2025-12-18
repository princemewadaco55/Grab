import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router';

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-gray-300">
            {/* Main Footer */}
            <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div>
                        <h3 className="text-gradient-vibrant mb-4 text-2xl font-extrabold">
                            Grab
                        </h3>
                        <p className="mb-4 text-sm leading-relaxed text-gray-400">
                            Your one-stop destination for amazing products at unbeatable prices.
                            Shop with confidence and enjoy fast, reliable delivery.
                        </p>
                        <div className="flex gap-3">
                            <a
                                href="#"
                                className="rounded-full bg-gray-800 p-2 transition-all hover:bg-primary-600 hover:scale-110 active:scale-95"
                                aria-label="Facebook"
                            >
                                <Facebook size={18} />
                            </a>
                            <a
                                href="#"
                                className="rounded-full bg-gray-800 p-2 transition-all hover:bg-primary-600 hover:scale-110 active:scale-95"
                                aria-label="Twitter"
                            >
                                <Twitter size={18} />
                            </a>
                            <a
                                href="#"
                                className="rounded-full bg-gray-800 p-2 transition-all hover:bg-pink-600 hover:scale-110 active:scale-95"
                                aria-label="Instagram"
                            >
                                <Instagram size={18} />
                            </a>
                            <a
                                href="#"
                                className="rounded-full bg-gray-800 p-2 transition-all hover:bg-red-600 hover:scale-110 active:scale-95"
                                aria-label="YouTube"
                            >
                                <Youtube size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">
                            Quick Links
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <a href="#" className="transition-colors hover:text-primary-400">
                                    About Us
                                </a>
                            </li>
                            <li>
                                <a href="#" className="transition-colors hover:text-primary-400">
                                    Contact
                                </a>
                            </li>
                            <li>
                                <a href="#" className="transition-colors hover:text-primary-400">
                                    FAQs
                                </a>
                            </li>
                            <li>
                                <a href="#" className="transition-colors hover:text-primary-400">
                                    Shipping Info
                                </a>
                            </li>
                            <li>
                                <a href="#" className="transition-colors hover:text-primary-400">
                                    Returns & Refunds
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Categories */}
                    <div>
                        <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">
                            Categories
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/category/electronics" className="transition-colors hover:text-primary-400">
                                    Electronics
                                </Link>
                            </li>
                            <li>
                                <Link to="/category/fashion" className="transition-colors hover:text-primary-400">
                                    Fashion
                                </Link>
                            </li>
                            <li>
                                <Link to="/category/groceries" className="transition-colors hover:text-primary-400">
                                    Groceries
                                </Link>
                            </li>
                            <li>
                                <Link to="/category/home-living" className="transition-colors hover:text-primary-400">
                                    Home & Living
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">
                            Contact Us
                        </h4>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start gap-3">
                                <MapPin size={18} className="mt-0.5 flex-shrink-0 text-primary-400" />
                                <span>123 Shopping Street, Mumbai, India</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone size={18} className="flex-shrink-0 text-primary-400" />
                                <span>+91 1234567890</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail size={18} className="flex-shrink-0 text-primary-400" />
                                <span>support@grab.com</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-gray-800">
                <div className="mx-auto max-w-7xl px-6 py-6">
                    <div className="flex flex-col items-center justify-between gap-4 text-sm md:flex-row">
                        <p className="text-gray-400">
                            © 2025 Grab. All rights reserved.
                        </p>
                        <div className="flex gap-6">
                            <a href="#" className="transition-colors hover:text-primary-400">
                                Privacy Policy
                            </a>
                            <a href="#" className="transition-colors hover:text-primary-400">
                                Terms of Service
                            </a>
                            <a href="#" className="transition-colors hover:text-primary-400">
                                Cookie Policy
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
