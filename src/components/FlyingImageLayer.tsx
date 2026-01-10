import { useEffect, useState } from 'react';
import { useCartAnimation } from '../context/CartAnimationContext';

export default function FlyingImageLayer() {
    const { flyingItems, removeFlyingItem, triggerCartBump } = useCartAnimation();

    return (
        <div className="fixed inset-0 pointer-events-none z-[100]">
            {flyingItems.map(item => (
                <FlyingItem
                    key={item.id}
                    item={item}
                    onComplete={() => {
                        triggerCartBump();
                        removeFlyingItem(item.id);
                    }}
                />
            ))}
        </div>
    );
}

function FlyingItem({ item, onComplete }: { item: any, onComplete: () => void }) {
    const [style, setStyle] = useState<React.CSSProperties>({
        left: item.start.left,
        top: item.start.top,
        width: item.start.width,
        height: item.start.height,
        transform: 'translate(0, 0) scale(1)',
        opacity: 1,
        borderRadius: '1rem',
        zIndex: 9999,
        pointerEvents: 'none',
    });

    useEffect(() => {
        // Trigger animation in next frame
        requestAnimationFrame(() => {
            const deltaX = item.end.left - item.start.left + (item.end.width / 2) - (item.start.width / 2);
            const deltaY = item.end.top - item.start.top + (item.end.height / 2) - (item.start.height / 2);

            setStyle(prev => ({
                ...prev,
                transform: `translate(${deltaX}px, ${deltaY}px) scale(0.1)`, // Shrink only
                opacity: 0.5,
                borderRadius: '50%' // Morph to circle
            }));
        });

        const timer = setTimeout(onComplete, 800);
        return () => clearTimeout(timer);
    }, [item, onComplete]);

    return (
        <img
            src={item.image}
            alt=""
            className="fixed object-cover shadow-2xl border-2 border-white transition-all cubic-bezier(0.2, 0.8, 0.2, 1)"
            style={{
                ...style,
                transitionDuration: '800ms'
            }}
        />
    );
}

// Note: React's 'transition' doesn't auto-run on mount for properties unless we use a layout effect or keyframes.
// For simplicity and performance, Keyframes might be better, OR we set a state 'active' after mount.
// Let's use a small internal state to trigger the move.
