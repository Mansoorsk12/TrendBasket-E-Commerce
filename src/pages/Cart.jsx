import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import CartItem from '../components/CartItem';
import ProductVisual from '../components/ProductVisual';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { calculateShippingINR, formatINR } from '../utils/currency';

export default function Cart() {
  const { user } = useAuth();
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    shippingCost,
    cartTotal,
    placeOrder,
    placeDirectOrder,
  } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const incomingBuyNow = location.state?.buyNowItem || null;
  const [buyNowItem, setBuyNowItem] = useState(incomingBuyNow);

  useEffect(() => {
    if (location.state?.buyNowItem) {
      setBuyNowItem(location.state.buyNowItem);
      setConfirmedOrder(null);
      setCheckoutError('');
    }
  }, [location.state]);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [checkoutError, setCheckoutError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user?.name && !customerName) {
      setCustomerName(user.name);
    }
    if (user?.address && !shippingAddress) {
      setShippingAddress(user.address);
    }
  }, [user, customerName, shippingAddress]);

  const isBuyNowMode = Boolean(buyNowItem);
  const buyNowSubtotal = buyNowItem
    ? Math.round(Number(buyNowItem.price) * buyNowItem.quantity)
    : 0;
  const buyNowShipping = calculateShippingINR(buyNowSubtotal);
  const buyNowTotal = Math.round(buyNowSubtotal + buyNowShipping);

  function updateBuyNowQuantity(delta) {
    setBuyNowItem((prev) => {
      if (!prev) return null;
      const maxStock = prev.stock && prev.stock > 0 ? prev.stock : 99;
      const nextQty = Math.min(maxStock, Math.max(1, prev.quantity + delta));
      return { ...prev, quantity: nextQty };
    });
  }

  function exitBuyNowMode() {
    setBuyNowItem(null);
    navigate('/cart', { replace: true, state: null });
  }

  async function handleCheckoutSubmit(event) {
    event.preventDefault();
    setCheckoutError('');

    const resolvedName = (customerName || user?.name || '').trim();
    const resolvedAddress = (shippingAddress || user?.address || '').trim();

    if (resolvedName.length < 2) {
      setCheckoutError('Please enter a recipient name for your order.');
      return;
    }

    if (resolvedAddress.length < 5) {
      setCheckoutError('Please enter a valid shipping address (at least 5 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = isBuyNowMode
        ? await placeDirectOrder({
            product: buyNowItem,
            quantity: buyNowItem.quantity,
            customerName: resolvedName,
            shippingAddress: resolvedAddress,
          })
        : await placeOrder({
            customerName: resolvedName,
            shippingAddress: resolvedAddress,
          });
      setBuyNowItem(null);
      if (isBuyNowMode) {
        navigate('/cart', { replace: true, state: null });
      }
      setConfirmedOrder(order);
    } catch (err) {
      setCheckoutError(err.message || 'Unable to place your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <section className="page-section">
        <div className="container">
          <div
            className="empty-state-card"
            style={{ maxWidth: 640, textAlign: 'left', alignItems: 'stretch' }}
          >
            <div className="alert alert-success">
              Order Confirmed &mdash; Thank you for shopping with TrendBasket.
            </div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              Order #{confirmedOrder.id}
            </h1>
            <p className="page-subtitle">
              Thank you, {confirmedOrder.customerName}. Your order has been placed and is listed in
              your Ordered Products page.
            </p>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Shipping To</span>
                <span>{confirmedOrder.shippingAddress}</span>
              </div>
              <div className="summary-row">
                <span>Items</span>
                <span className="tabular-nums">
                  {confirmedOrder.items.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>
              <div className="summary-row">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {confirmedOrder.shipping === 0
                    ? 'Free'
                    : formatINR(confirmedOrder.shipping)}
                </span>
              </div>
            </div>

            <div className="summary-total">
              <span>Total Paid</span>
              <span className="tabular-nums">{formatINR(confirmedOrder.total)}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
              <Link to="/orders" className="btn btn-primary">
                View Ordered Products
              </Link>
              <Link to="/categories" className="btn btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!isBuyNowMode && cartItems.length === 0) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="empty-state-card">
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              Your cart is empty
            </h1>
            <p className="page-subtitle">
              Looks like you have not added any items yet. Explore our collections to find products
              you like.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
              <Link to="/categories" className="btn btn-primary">
                Continue Shopping
              </Link>
              <Link to="/orders" className="btn btn-outline">
                Ordered Products
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            {isBuyNowMode ? 'Express Checkout' : 'Shopping Cart'}
          </h1>
          <p className="page-subtitle tabular-nums">
            {isBuyNowMode
              ? 'Complete your direct purchase right away without altering your saved cart.'
              : `You have ${cartCount} ${cartCount === 1 ? 'item' : 'items'} in your cart.`}
          </p>
        </div>

        <div className="cart-layout">
          <div className="cart-list">
            {isBuyNowMode ? (
              <article className="cart-item">
                <Link to={`/product/${buyNowItem.id}`} className="cart-item-media">
                  <ProductVisual
                    image={buyNowItem.image}
                    visualType={buyNowItem.visualType}
                    alt={buyNowItem.name}
                    className="cart-item-img"
                  />
                </Link>

                <div className="cart-item-info">
                  <span className="cart-item-category">{buyNowItem.category}</span>
                  <Link to={`/product/${buyNowItem.id}`} className="cart-item-name">
                    {buyNowItem.name}
                  </Link>
                  <span className="cart-item-unit-price tabular-nums">
                    {formatINR(buyNowItem.price)} each
                  </span>
                </div>

                <div className="cart-item-controls">
                  <div className="qty-control" aria-label={`Quantity for ${buyNowItem.name}`}>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateBuyNowQuantity(-1)}
                      disabled={buyNowItem.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="qty-value tabular-nums">{buyNowItem.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateBuyNowQuantity(1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <div className="cart-item-subtotal tabular-nums">{formatINR(buyNowSubtotal)}</div>

                  <button
                    type="button"
                    onClick={exitBuyNowMode}
                    className="btn btn-danger-outline btn-sm"
                  >
                    Cancel Buy Now
                  </button>
                </div>
              </article>
            ) : (
              cartItems.map((item) => <CartItem key={item.id} item={item} />)
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/categories" className="btn btn-outline">
                Continue Shopping
              </Link>
              {isBuyNowMode && cartCount > 0 && (
                <button type="button" onClick={exitBuyNowMode} className="btn btn-outline">
                  View Saved Cart ({cartCount})
                </button>
              )}
            </div>
          </div>

          <aside className="summary-card">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatINR(isBuyNowMode ? buyNowSubtotal : cartSubtotal)}
                </span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {(isBuyNowMode ? buyNowShipping : shippingCost) === 0
                    ? 'Free'
                    : formatINR(isBuyNowMode ? buyNowShipping : shippingCost)}
                </span>
              </div>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <span className="tabular-nums">
                {formatINR(isBuyNowMode ? buyNowTotal : cartTotal)}
              </span>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="checkout-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  className="form-input"
                  placeholder="Recipient name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="checkout-address" className="form-label">
                  Delivery Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  className="form-input"
                  placeholder="Street, City, Postal Code"
                  value={shippingAddress}
                  onChange={(event) => setShippingAddress(event.target.value)}
                />
              </div>

              {checkoutError && (
                <div className="alert alert-error" role="alert">
                  {checkoutError}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting
                  ? 'Placing Order...'
                  : isBuyNowMode
                    ? 'Complete Purchase'
                    : 'Place Order'}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </section>
  );
}
