import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductVisual from '../components/ProductVisual';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { fetchProductById } from '../services/productService';
import { formatINR } from '../utils/currency';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setLoading(true);
      setQuantity(1);
      setAddedMessage('');
      const foundProduct = await fetchProductById(id);
      if (isMounted) {
        setProduct(foundProduct);
        setLoading(false);
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="empty-state-card">
            <p>Loading product details...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="empty-state-card">
            <h1>Product not found</h1>
            <p className="page-subtitle">
              The product you are looking for may have been moved or removed.
            </p>
            <Link to="/categories" className="btn btn-primary">
              Browse Categories
            </Link>
          </div>
        </div>
      </section>
    );
  }

  function handleAdd() {
    addToCart(product, quantity);
    setAddedMessage(`Added ${quantity} item${quantity > 1 ? 's' : ''} to your cart.`);
    window.setTimeout(() => setAddedMessage(''), 2000);
  }

  function handleBuyNow() {
    if (product.stock === 0) return;
    navigate('/cart', {
      state: {
        buyNowItem: {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.detailImage || product.image,
          visualType: product.visualType,
          category: product.category,
          stock: product.stock,
          quantity,
        },
      },
    });
  }

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 20 }}>
          <Link to="/categories" className="section-link">
            &larr; Back to Catalog
          </Link>
        </div>

        <div className="pdp-grid">
          <div className="pdp-media">
            <ProductVisual
              image={product.detailImage || product.image}
              visualType={product.visualType}
              alt={product.name}
              contain={product.source === 'huggingface'}
            />
          </div>

          <div className="pdp-details">
            <div className="product-meta-line">
              <span>
                {product.category}
                {product.brand ? ` · ${product.brand}` : ''}
              </span>
              <span className="product-rating tabular-nums">★ {product.rating.toFixed(1)} rating</span>
            </div>

            <h1 className="page-title" style={{ marginBottom: 0 }}>
              {product.name}
            </h1>

            <div className="pdp-price tabular-nums">{formatINR(product.price)}</div>

            <p style={{ color: 'var(--color-text-muted)' }}>{product.description}</p>

            <div className="info-value tabular-nums">
              Availability: {product.stock} units in stock
            </div>

            <div className="pdp-actions">
              <div className="qty-control" aria-label="Select quantity">
                <button
                  type="button"
                  className="qty-btn"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                >
                  -
                </button>
                <span className="qty-value tabular-nums">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  disabled={product.stock === 0 || quantity >= product.stock}
                  onClick={() =>
                    setQuantity((prev) => Math.min(Math.max(1, product.stock), prev + 1))
                  }
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock === 0}
                className="btn btn-primary"
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="btn btn-buy-now"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={
                  isInWishlist(product.id)
                    ? 'btn btn-outline pdp-wishlist-btn pdp-wishlist-btn-active'
                    : 'btn btn-outline pdp-wishlist-btn'
                }
                aria-pressed={isInWishlist(product.id)}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill={isInWishlist(product.id) ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
                <span>{isInWishlist(product.id) ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {addedMessage && (
              <div className="alert alert-success" role="status">
                {addedMessage}{' '}
                <Link to="/cart" className="auth-footer-link">
                  View Cart
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
