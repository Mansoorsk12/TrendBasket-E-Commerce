import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatINR } from '../utils/currency';

export default function Wishlist() {
  const { wishlistItems, wishlistCount, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [movedNotice, setMovedNotice] = useState('');

  const totalSavedValue = wishlistItems.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0
  );

  function handleAddAllToCart() {
    const inStockItems = wishlistItems.filter((item) => item.stock !== 0);
    for (const item of inStockItems) {
      addToCart(item, 1);
    }
    setMovedNotice(
      `Added ${inStockItems.length} saved ${inStockItems.length === 1 ? 'item' : 'items'} to your cart.`
    );
    window.setTimeout(() => setMovedNotice(''), 2500);
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header orders-page-header">
          <div>
            <h1 className="page-title">Saved Wishlist</h1>
            <p className="page-subtitle">
              Keep track of products you love and move them to your cart whenever you are ready.
            </p>
          </div>
          <Link to="/categories" className="btn btn-outline">
            Explore Catalog
          </Link>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="empty-state-card">
            <div className="wishlist-empty-icon" aria-hidden="true">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </div>
            <h2 style={{ fontSize: '1.25rem' }}>Your wishlist is empty</h2>
            <p className="page-subtitle">
              Tap the heart icon on any product card to save items for later comparison or quick
              checkout.
            </p>
            <Link to="/categories" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="wishlist-toolbar">
              <div className="wishlist-summary-meta tabular-nums">
                <span>
                  <strong>{wishlistCount}</strong> saved {wishlistCount === 1 ? 'item' : 'items'}
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Total value: <strong>{formatINR(totalSavedValue)}</strong>
                </span>
              </div>

              <div className="wishlist-toolbar-actions">
                <button
                  type="button"
                  onClick={handleAddAllToCart}
                  className="btn btn-primary btn-sm"
                >
                  Add All to Cart
                </button>
                <button
                  type="button"
                  onClick={clearWishlist}
                  className="btn btn-danger-outline btn-sm"
                >
                  Clear Wishlist
                </button>
              </div>
            </div>

            {movedNotice && (
              <div className="alert alert-success" role="status" style={{ marginBottom: 20 }}>
                {movedNotice}{' '}
                <Link to="/cart" className="auth-footer-link">
                  View Cart
                </Link>
              </div>
            )}

            <div className="product-grid">
              {wishlistItems.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
