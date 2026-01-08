import { useState, useEffect, useMemo } from "react";
import type { CartItem, Product } from "../types";

const CART_STORAGE_KEY = "grab_cart";
const MAX_QTY = 99;

/* -------------------- Helpers -------------------- */
function loadCartFromStorage(): CartItem[] {
    if (typeof window === "undefined") return [];

    try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        console.log('📂 Loading cart from localStorage:', stored);
        if (!stored) {
            console.log('📂 No cart found in localStorage');
            return [];
        }
        const parsed = JSON.parse(stored);
        console.log('📂 Loaded cart:', parsed);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        console.warn("Invalid cart data in localStorage. Resetting cart.");
        localStorage.removeItem(CART_STORAGE_KEY);
        return [];
    }
}

export function useCart() {
    const [cart, setCart] = useState<CartItem[]>(loadCartFromStorage);

    /* -------------------- Persist -------------------- */
    useEffect(() => {
        if (typeof window === "undefined") return;
        console.log('💾 Persisting cart to localStorage:', cart);
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        console.log('✅ Cart saved. localStorage now has:', localStorage.getItem(CART_STORAGE_KEY));
    }, [cart]);

    /* -------------------- Actions -------------------- */
    const addToCart = (product: Product, quantity: number = 1): boolean => {
        console.log('🛒 addToCart called:', {
            productId: product?.id,
            productName: product?.name,
            inStock: product?.inStock,
            quantity
        });

        // Validate product exists and has required properties
        if (!product || !product.id) {
            console.error('❌ Invalid product - missing product or product.id:', product);
            return false;
        }

        // Check if product is in stock (default to true if undefined)
        if (product.inStock === false) {
            console.warn('⚠️ Product out of stock:', product.name);
            return false;
        }

        try {
            const safeQty = Math.min(Math.max(quantity, 1), MAX_QTY);
            console.log('✅ Adding to cart with quantity:', safeQty);

            setCart((prev) => {
                const existing = prev.find(
                    (item) => item.product.id === product.id
                );

                if (existing) {
                    console.log('📦 Product already in cart, updating quantity');
                    return prev.map((item) =>
                        item.product.id === product.id
                            ? {
                                ...item,
                                quantity: Math.min(
                                    item.quantity + safeQty,
                                    MAX_QTY
                                ),
                            }
                            : item
                    );
                }

                console.log('🆕 Adding new product to cart');
                return [...prev, { product, quantity: safeQty }];
            });

            console.log('✅ Successfully added to cart');
            return true;
        } catch (error) {
            console.error('❌ Error adding to cart:', error);
            return false;
        }
    };

    const removeFromCart = (productId: string) => {
        setCart((prev) =>
            prev.filter((item) => item.product.id !== productId)
        );
    };

    const updateQuantity = (productId: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        const safeQty = Math.min(quantity, MAX_QTY);

        setCart((prev) =>
            prev.map((item) =>
                item.product.id === productId
                    ? { ...item, quantity: safeQty }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCart([]);
    };

    /* -------------------- Derived -------------------- */
    const total = useMemo(
        () =>
            cart.reduce(
                (sum, item) => sum + item.product.price * item.quantity,
                0
            ),
        [cart]
    );

    const itemCount = useMemo(
        () => cart.reduce((sum, item) => sum + item.quantity, 0),
        [cart]
    );

    return {
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        total,
        itemCount,
    };
}
