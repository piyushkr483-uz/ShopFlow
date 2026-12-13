
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import api from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

const emptyCart = {
    items: [],
    subtotalInPaise: 0,
    totalItems: 0
};

export const CartProvider = ({ children }) => {

    const { user } = useAuth();

    const [cart, setCart] = useState(emptyCart);
    const [loading, setLoading] = useState(false);

    // Fetch cart from backend
    const fetchCart = useCallback(async () => {

        if (!user) {
            setCart(emptyCart);
            return;
        }

        try {
            setLoading(true);

            const response = await api.get("/cart");

            setCart(response.data.cart);

        } catch (error) {
            console.error("Fetch cart error:", error);

        } finally {
            setLoading(false);
        }

    }, [user]);

    // Fetch cart when user logs in
    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    // Add product
    const addToCart = async (productId, quantity = 1) => {

        const response = await api.post("/cart/items", {
            productId,
            quantity
        });

        setCart(response.data.cart);

        return response.data;
    };

    // Update product quantity
    const updateQuantity = async (productId, quantity) => {

        const response = await api.patch(
            `/cart/items/${productId}`,
            { quantity }
        );

        setCart(response.data.cart);

        return response.data;
    };

    // Remove product
    const removeFromCart = async (productId) => {

        const response = await api.delete(
            `/cart/items/${productId}`
        );

        setCart(response.data.cart);

        return response.data;
    };

    // Clear cart
    const clearCart = async () => {

        const response = await api.delete("/cart/clear");

        setCart(response.data.cart);

        return response.data;
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                fetchCart,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    return useContext(CartContext);
};
