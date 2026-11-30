import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatINR } from '../utils/currency';
import ProductVisual from './ProductVisual';

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const [justAdded, setJustAdded] = useState(false);

  const saved = isInWishlist(product.id);

  function handlePointerMove(event) {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    node.style.setProperty('--spotlight-x', `${x}px`);
    node.style.setProperty('--spotlight-y', `${y}px`);
  }

  function handleToggleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(product);
  }

  function handleAddToCart() {
    if (product.stock === 0) return;
    addToCart(product, 1);
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
    }, 1200);
  }

  function handleBuyNow() {
    if (product.stock === 0) return;
    navigate('/cart', {
      state: {
        buyNowItem: {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          visualType: product.visualType,
          category: product.category,
          stock: product.stock,
          quantity: 1,
        },
      },
    });
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={handlePointerMove}
      className="product-card"
      style={{ '--card-index': index }}
    >
      <div className="product-card-spotlight" aria-hidden="true" />

      <div className="product-card-media-wrap">
        <Link to={`/product/${product.id}`} className="product-card-media">
          <ProductVisual
            image={product.image}
            visualType={product.visualType}
            alt={product.name}
            className="product-card-img"
            contain={product.source === 'huggingface'}
          />
          <span className="product-card-sheen" aria-hidden="true" />
          <span className="product-card-explore" aria-hidden="true">
            Quick View &rarr;
          </span>
        </Link>

        <button
          type="button"
          onClick={handleToggleWishlist}
          className={
            saved ? 'wishlist-heart-btn wishlist-heart-btn-active' : 'wishlist-heart-btn'
          }
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          title={saved ? 'Remove from Wishlist' : 'Save for Later'}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={saved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>

      <div className="product-card-body">
        <div className="product-meta-line">
          <span className="product-category-label">{product.category}</span>
          <span className="product-rating tabular-nums">★ {product.rating.toFixed(1)}</span>
        </div>

        <Link to={`/product/${product.id}`} className="product-title">
          {product.name}
        </Link>

        <p className="product-description-short">{product.description}</p>

        <div className="product-card-footer">
          <div className="product-price-row">
            <span className="product-price tabular-nums">{formatINR(product.price)}</span>
            <span className="product-stock tabular-nums">{product.stock} in stock</span>
          </div>

          <div className="product-actions">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={
                justAdded
                  ? 'btn btn-accent btn-sm product-btn-added'
                  : 'btn btn-primary btn-sm'
              }
            >
              {justAdded && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              <span>
                {product.stock === 0 ? 'Out of Stock' : justAdded ? 'Added' : 'Add to Cart'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="btn btn-buy-now btn-sm"
            >
              <span>Buy Now</span>
            </button>
          </div>

          <Link to={`/product/${product.id}`} className="product-details-link">
            <span>View details</span>
            <span className="product-details-arrow" aria-hidden="true">
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
