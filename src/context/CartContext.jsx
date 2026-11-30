import { createContext, useContext, useEffect, useState } from 'react';
import { createServerOrder, fetchServerOrders } from '../services/authService';
import { calculateShippingINR } from '../utils/currency';
import { getFromStorage, saveToStorage } from '../utils/storage';
import { useAuth } from './AuthContext';

const CART_STORAGE_KEY = 'shopease_cart_items';
const ORDERS_STORAGE_KEY = 'shopease_orders';

const CartContext = createContext(null);

function normalizeCartItems(rawItems) {
  if (!Array.isArray(rawItems)) {
    return [];
  }
  return rawItems
    .filter(
      (item) =>
        item &&
        (typeof item.id === 'number' || (typeof item.id === 'string' && item.id.trim().length > 0)) &&
        typeof item.price === 'number'
    )
    .map((item) => ({
      ...item,
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
    }));
}

export function CartProvider({ children }) {
  const { isAuthenticated, token, user } = useAuth();

  const [cartItems, setCartItems] = useState(() =>
    normalizeCartItems(getFromStorage(CART_STORAGE_KEY, []))
  );

  const [orders, setOrders] = useState(() => {
    const saved = getFromStorage(ORDERS_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    saveToStorage(CART_STORAGE_KEY, cartItems);
  }, [cartItems]);

  useEffect(() => {
    saveToStorage(ORDERS_STORAGE_KEY, orders);
  }, [orders]);

  useEffect(() => {
    let isMounted = true;

    async function loadUserOrders() {
      if (!isAuthenticated || !token) {
        return;
      }
      try {
        const data = await fetchServerOrders(token);
        if (isMounted && Array.isArray(data.orders)) {
          setOrders((prevLocal) => {
            const seenIds = new Set(data.orders.map((order) => order.id));
            const merged = [...data.orders];
            for (const localOrder of prevLocal) {
              if (!seenIds.has(localOrder.id)) {
                merged.push(localOrder);
              }
            }
            return merged;
          });
        }
      } catch {
        // Keep local orders if server request fails
      }
    }

    loadUserOrders();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, token]);

  function addToCart(product, quantityToAdd = 1) {
    const safeQuantity = Math.max(1, Math.floor(Number(quantityToAdd) || 1));

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => String(item.id) === String(product.id));
      if (existingIndex !== -1) {
        const updated = [...prevItems];
        const currentItem = updated[existingIndex];
        updated[existingIndex] = {
          ...currentItem,
          quantity: currentItem.quantity + safeQuantity,
        };
        return updated;
      }

      return [
        ...prevItems,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          visualType: product.visualType,
          category: product.category,
          quantity: safeQuantity,
        },
      ];
    });
  }

  function updateQuantity(productId, newQuantity) {
    const safeQuantity = Math.max(1, Math.floor(Number(newQuantity) || 1));
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        String(item.id) === String(productId) ? { ...item, quantity: safeQuantity } : item
      )
    );
  }

  function increaseQuantity(productId) {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        String(item.id) === String(productId) ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }

  function decreaseQuantity(productId) {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        String(item.id) === String(productId)
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item
      )
    );
  }

  function removeFromCart(productId) {
    setCartItems((prevItems) => prevItems.filter((item) => String(item.id) !== String(productId)));
  }

  function clearCart() {
    setCartItems([]);
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = Math.round(
    cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  );

  const shippingCost = calculateShippingINR(cartSubtotal);
  const cartTotal = Math.round(cartSubtotal + shippingCost);

  async function submitOrderItems({ items, subtotal, shipping, total, customerName, shippingAddress }) {
    let createdOrder = null;

    if (isAuthenticated && token) {
      try {
        const data = await createServerOrder(token, {
          customerName,
          shippingAddress,
          items,
        });
        createdOrder = data.order;
      } catch {
        createdOrder = null;
      }
    }

    if (!createdOrder) {
      createdOrder = {
        id: `TB-${Math.floor(100000 + Math.random() * 900000)}`,
        userId: user ? user.id : 'guest',
        customerName: customerName || (user ? user.name : 'Shopper'),
        shippingAddress: shippingAddress || 'Standard Delivery',
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          category: item.category,
          image: item.image || '',
          visualType: item.visualType || '',
        })),
        subtotal,
        shipping,
        total,
        status: 'Order Confirmed',
        createdAt: new Date().toISOString(),
      };
    }

    setOrders((prevOrders) => [createdOrder, ...prevOrders]);
    return createdOrder;
  }

  async function placeOrder({ customerName, shippingAddress }) {
    if (cartItems.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const createdOrder = await submitOrderItems({
      items: cartItems,
      subtotal: cartSubtotal,
      shipping: shippingCost,
      total: cartTotal,
      customerName,
      shippingAddress,
    });

    clearCart();
    return createdOrder;
  }

  async function placeDirectOrder({ product, quantity = 1, customerName, shippingAddress }) {
    if (!product) {
      throw new Error('No product selected for purchase.');
    }

    const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
    const unitPrice = Math.max(0, Math.round(Number(product.price) || 0));
    const subtotal = Math.round(unitPrice * safeQuantity);
    const shipping = calculateShippingINR(subtotal);
    const total = Math.round(subtotal + shipping);

    const item = {
      id: product.id,
      name: product.name,
      price: unitPrice,
      image: product.image || '',
      visualType: product.visualType || '',
      category: product.category || 'General',
      quantity: safeQuantity,
    };

    return submitOrderItems({
      items: [item],
      subtotal,
      shipping,
      total,
      customerName,
      shippingAddress,
    });
  }

  const value = {
    cartItems,
    cartCount,
    cartSubtotal,
    shippingCost,
    cartTotal,
    orders,
    addToCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    placeDirectOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return context;
}
