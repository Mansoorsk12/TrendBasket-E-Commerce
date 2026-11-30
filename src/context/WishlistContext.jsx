import { createContext, useContext, useEffect, useState } from 'react';
import { getFromStorage, saveToStorage } from '../utils/storage';

const WISHLIST_STORAGE_KEY = 'trendbasket_wishlist_items';

const WishlistContext = createContext(null);

function normalizeWishlistItems(rawItems) {
  if (!Array.isArray(rawItems)) {
    return [];
  }
  return rawItems.filter(
    (item) => item && (typeof item.id === 'number' || typeof item.id === 'string') && item.name
  );
}

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(() =>
    normalizeWishlistItems(getFromStorage(WISHLIST_STORAGE_KEY, []))
  );

  useEffect(() => {
    saveToStorage(WISHLIST_STORAGE_KEY, wishlistItems);
  }, [wishlistItems]);

  function isInWishlist(productId) {
    return wishlistItems.some((item) => String(item.id) === String(productId));
  }

  function addToWishlist(product) {
    if (!product || product.id === undefined || product.id === null) return;
    setWishlistItems((prev) => {
      if (prev.some((item) => String(item.id) === String(product.id))) {
        return prev;
      }
      return [
        {
          id: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          image: product.image || '',
          detailImage: product.detailImage || product.image || '',
          visualType: product.visualType || 'audio',
          category: product.category || 'General',
          brand: product.brand || '',
          rating: Number(product.rating) || 4.5,
          stock: typeof product.stock === 'number' ? product.stock : 10,
          description: product.description || '',
          source: product.source || 'dummyjson',
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }

  function removeFromWishlist(productId) {
    setWishlistItems((prev) => prev.filter((item) => String(item.id) !== String(productId)));
  }

  function toggleWishlist(product) {
    if (!product) return false;
    const exists = isInWishlist(product.id);
    if (exists) {
      removeFromWishlist(product.id);
      return false;
    }
    addToWishlist(product);
    return true;
  }

  function clearWishlist() {
    setWishlistItems([]);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used inside a WishlistProvider');
  }
  return context;
}
