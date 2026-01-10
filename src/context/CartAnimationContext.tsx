import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import type { ReactNode } from 'react';

interface FlyItem {
    id: number;
    image: string;
    start: DOMRect;
    end: DOMRect;
}

interface CartAnimationContextType {
    cartIconRef: React.RefObject<HTMLDivElement | null>;
    isCartAnimating: boolean;
    triggerCartBump: () => void;
    flyToCart: (startRect: DOMRect, image: string) => void;
    flyingItems: FlyItem[];
    removeFlyingItem: (id: number) => void;
}

const CartAnimationContext = createContext<CartAnimationContextType | undefined>(undefined);

export const CartAnimationProvider = ({ children }: { children: ReactNode }) => {
    const cartIconRef = useRef<HTMLDivElement>(null);
    const [isCartAnimating, setIsCartAnimating] = useState(false);
    const [flyingItems, setFlyingItems] = useState<FlyItem[]>([]);

    const triggerCartBump = useCallback(() => {
        setIsCartAnimating(true);
        setTimeout(() => setIsCartAnimating(false), 300); // Reset after animation
    }, []);

    const flyToCart = useCallback((start: DOMRect, image: string) => {
        const end = cartIconRef.current?.getBoundingClientRect();
        if (!end) return;

        const id = Date.now() + Math.random();
        setFlyingItems(prev => [...prev, { id, image, start, end }]);
    }, []);

    const removeFlyingItem = useCallback((id: number) => {
        setFlyingItems(prev => prev.filter(item => item.id !== id));
    }, []);

    return (
        <CartAnimationContext.Provider value={{
            cartIconRef,
            isCartAnimating,
            triggerCartBump,
            flyToCart,
            flyingItems,
            removeFlyingItem
        }}>
            {children}
        </CartAnimationContext.Provider>
    );
};

export const useCartAnimation = () => {
    const context = useContext(CartAnimationContext);
    if (!context) {
        throw new Error('useCartAnimation must be used within a CartAnimationProvider');
    }
    return context;
};
