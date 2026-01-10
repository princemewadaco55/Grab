import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import bearHotDeal from '../assets/bear-hot-deal.png';

const banners = [
    {
        image: "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/bf42fbdd3d37c8c3.jpg?q=20",
        title: "Mega Electronics Sale",
        subtitle: "Up to 60% Off on Top Brands",
        cta: "Shop Now",
        link: "/category/electronics"
    },
    {
        image: "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/9e9aa250df5ebba3.jpg?q=20",
        title: "Fashion Fest",
        subtitle: "Trending Styles for Everyone",
        cta: "Explore",
        link: "/category/fashion"
    },
    {
        image: "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/aa1b2bdcf519b468.jpg?q=20",
        title: "Home Makeover",
        subtitle: "Decor & Furniture Deals",
        cta: "Discover",
        link: "/category/home"
    },
];

export default function Hero() {
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const nextSlide = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setCurrentSlide((prev) => (prev + 1) % banners.length);
    };

    const prevSlide = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
    };

    return (
        <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-gray-900 overflow-hidden group">
            {/* Decorative Elements */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute top-0 left-0 w-96 h-96 bg-primary-500 rounded-full filter blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent-500 rounded-full filter blur-3xl translate-x-1/2 translate-y-1/2"></div>
            </div>

            <div className="w-full h-[160px] sm:h-[200px] md:h-[260px] lg:h-[300px] relative">
                {banners.map((banner, index) => (
                    <div
                        key={index}
                        className={`absolute inset-0 transition-all duration-700 ease-out ${index === currentSlide
                            ? 'opacity-100 z-10 scale-100'
                            : 'opacity-0 z-0 scale-105'
                            }`}
                    >
                        <img
                            src={banner.image}
                            alt={banner.title}
                            className="absolute inset-0 w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop';
                            }}
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/50 to-transparent"></div>

                        {/* Content */}
                        <div className="absolute inset-0 flex items-center">
                            <div className="max-w-7xl mx-auto px-6 sm:px-8 w-full">
                                <div className="flex items-center justify-between">
                                    <div className={`max-w-lg transition-all duration-700 ${index === currentSlide
                                        ? 'opacity-100 translate-x-0'
                                        : 'opacity-0 -translate-x-10'
                                        }`}>
                                        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-white mb-2 sm:mb-3 leading-tight">
                                            {banner.title}
                                        </h2>
                                        <p className="text-xs sm:text-sm md:text-base text-gray-200 mb-3 sm:mb-5">
                                            {banner.subtitle}
                                        </p>
                                        <Link
                                            to={banner.link}
                                            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-bold text-xs sm:text-sm rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                                        >
                                            {banner.cta}
                                            <ChevronRight className="w-4 h-4" />
                                        </Link>
                                    </div>

                                    {/* Bear Mascot with Hot Deal Card */}
                                    <div
                                        className={`hidden md:block w-32 h-32 lg:w-40 lg:h-40 xl:w-48 xl:h-48 bg-contain bg-no-repeat bg-center animate-float drop-shadow-2xl transition-all duration-700 ${index === currentSlide
                                            ? 'opacity-100 translate-y-0'
                                            : 'opacity-0 translate-y-10'
                                            }`}
                                        style={{ backgroundImage: `url(${bearHotDeal})` }}
                                        aria-label="Bear holding hot deal card"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Navigation Arrows */}
                <button
                    onClick={prevSlide}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                    <ChevronLeft className="text-white w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <button
                    onClick={nextSlide}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                    <ChevronRight className="text-white w-5 h-5 sm:w-6 sm:h-6" />
                </button>

                {/* Indicators */}
                <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3 z-20">
                    {banners.map((_, index) => (
                        <button
                            key={index}
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentSlide(index);
                            }}
                            className={`transition-all duration-300 rounded-full ${index === currentSlide
                                ? 'w-8 h-2 bg-accent-500'
                                : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
