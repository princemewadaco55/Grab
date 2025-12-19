import { Star, Quote } from 'lucide-react';
import { useState, useEffect } from 'react';

const testimonials = [
    {
        id: '1',
        name: 'Priya Sharma',
        avatar: 'https://i.pravatar.cc/150?img=1',
        rating: 5,
        comment: 'Amazing shopping experience! Fast delivery and excellent product quality. Highly recommended!',
        date: '2 days ago',
    },
    {
        id: '2',
        name: 'Rahul Verma',
        avatar: 'https://i.pravatar.cc/150?img=12',
        rating: 5,
        comment: 'Best prices I\'ve found online. The customer service is top-notch and very responsive.',
        date: '1 week ago',
    },
    {
        id: '3',
        name: 'Anita Desai',
        avatar: 'https://i.pravatar.cc/150?img=5',
        rating: 4,
        comment: 'Great variety of products. Love the easy checkout process and secure payment options.',
        date: '2 weeks ago',
    },
    {
        id: '4',
        name: 'Vikram Singh',
        avatar: 'https://i.pravatar.cc/150?img=15',
        rating: 5,
        comment: 'Fantastic deals and discounts! I saved so much money shopping here. Will definitely come back!',
        date: '3 weeks ago',
    },
];

export default function Testimonials() {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % testimonials.length);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    return (
        <section className="bg-gradient-to-b from-gray-50 to-white py-16 md:py-24">
            <div className="mx-auto max-w-7xl px-6">
                {/* Section Header */}
                <div className="mb-12 text-center">
                    <h2 className="mb-4 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
                        What Our Customers Say
                    </h2>
                    <p className="text-lg text-gray-600">
                        Don't just take our word for it - hear from our happy customers
                    </p>
                </div>

                {/* Testimonials Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {testimonials.map((testimonial, index) => (
                        <div
                            key={testimonial.id}
                            className={`group flex h-full flex-col rounded-2xl bg-white p-6 shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-xl animate-fade-in ${index === activeIndex ? 'ring-2 ring-primary-500' : ''
                                }`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            {/* Quote Icon */}
                            <div className="mb-4 inline-flex rounded-full bg-primary-100 p-3">
                                <Quote size={20} className="text-primary-600" />
                            </div>

                            {/* Rating */}
                            <div className="mb-3 flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={16}
                                        className={
                                            i < testimonial.rating
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                        }
                                    />
                                ))}
                            </div>

                            {/* Comment */}
                            <p className="mb-4 flex-grow text-sm leading-relaxed text-gray-700">
                                "{testimonial.comment}"
                            </p>

                            {/* User Info */}
                            <div className="mt-auto flex items-center gap-3 border-t pt-4">
                                <img
                                    src={testimonial.avatar}
                                    alt={testimonial.name}
                                    className="h-10 w-10 rounded-full object-cover"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">
                                        {testimonial.name}
                                    </p>
                                    <p className="text-xs text-gray-500">{testimonial.date}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Indicators */}
                <div className="mt-8 flex justify-center gap-2">
                    {testimonials.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setActiveIndex(index)}
                            className={`h-2 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-8 bg-primary-600' : 'w-2 bg-gray-300'
                                }`}
                            aria-label={`View testimonial ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
