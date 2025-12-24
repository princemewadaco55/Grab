import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const banners = [
    "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/bf42fbdd3d37c8c3.jpg?q=20",
    "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/9e9aa250df5ebba3.jpg?q=20",
    "https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/aa1b2bdcf519b468.jpg?q=20",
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
        <section className="relative bg-gray-100 mb-4 cursor-pointer overflow-hidden group">
            <div className="w-full h-[180px] sm:h-[200px] md:h-[280px] lg:h-[320px] relative">
                {banners.map((banner, index) => (
                    <img
                        key={index}
                        src={banner}
                        alt={`Hero Banner ${index + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover md:object-fill transition-opacity duration-500 ease-in-out ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
                            }`}
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop';
                        }}
                    />
                ))}

                {/* Navigation Arrows (Hidden on mobile, visible on hover desktop) */}
                <button
                    onClick={prevSlide}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 w-8 h-20 sm:w-10 sm:h-24 flex items-center justify-center rounded-r-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <ChevronLeft className="text-gray-800" size={24} />
                </button>
                <button
                    onClick={nextSlide}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 w-8 h-20 sm:w-10 sm:h-24 flex items-center justify-center rounded-l-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <ChevronRight className="text-gray-800" size={24} />
                </button>

                {/* Indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                    {banners.map((_, index) => (
                        <button
                            key={index}
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentSlide(index);
                            }}
                            className={`w-2 h-2 rounded-full transition-all ${index === currentSlide ? 'bg-white scale-125' : 'bg-white/50'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

