import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductVisual from '../components/ProductVisual';
import { useCart } from '../context/CartContext';
import { fetchAllProducts } from '../services/productService';

export default function Orders() {
  const { orders, addToCart } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [catalogMap, setCatalogMap] = useState({});
  const [reorderedKey, setReorderedKey] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadCatalogFallback() {
      const hasMissingImages = orders.some((order) =>
        order.items?.some((item) => !item.image)
      );
      if (!hasMissingImages) return;

      const products = await fetchAllProducts();
      if (isMounted && Array.isArray(products)) {
        const lookup = {};
        for (const product of products) {
          lookup[product.id] = product;
        }
        setCatalogMap(lookup);
      }
    }

    loadCatalogFallback();

    return () => {
      isMounted = false;
    };
  }, [orders]);

  const totalItemsOrdered = useMemo(
    () =>
      orders.reduce(
        (sum, order) =>
          sum +
          (Array.isArray(order.items)
            ? order.items.reduce((itemSum, item) => itemSum + (item.quantity || 1), 0)
            : 0),
        0
      ),
    [orders]
  );

  const totalSpent = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.total || 0), 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((order) => {
      const matchesId = String(order.id || '').toLowerCase().includes(q);
      const matchesCustomer = String(order.customerName || '').toLowerCase().includes(q);
      const matchesItem = Array.isArray(order.items)
        ? order.items.some(
            (item) =>
              String(item.name || '').toLowerCase().includes(q) ||
              String(item.category || '').toLowerCase().includes(q)
          )
        : false;
      return matchesId || matchesCustomer || matchesItem;
    });
  }, [orders, searchQuery]);

  function resolveItemVisual(item) {
    const fallback = catalogMap[item.id];
    return {
      image: item.image || fallback?.image || '',
      visualType: item.visualType || fallback?.visualType || 'audio',
    };
  }

  function handleBuyAgain(orderId, item) {
    const visual = resolveItemVisual(item);
    addToCart(
      {
        id: item.id,
        name: item.name,
        price: Number(item.price),
        image: visual.image,
        visualType: visual.visualType,
        category: item.category || 'General',
      },
      1
    );
    const key = `${orderId}-${item.id}`;
    setReorderedKey(key);
    window.setTimeout(() => {
      setReorderedKey((prev) => (prev === key ? '' : prev));
    }, 1500);
  }

  function handleBuyNow(item) {
    const visual = resolveItemVisual(item);
    navigate('/cart', {
      state: {
        buyNowItem: {
          id: item.id,
          name: item.name,
          price: Number(item.price),
          image: visual.image,
          visualType: visual.visualType,
          category: item.category || 'General',
          quantity: 1,
        },
      },
    });
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header orders-page-header">
          <div>
            <h1 className="page-title">Ordered Products</h1>
            <p className="page-subtitle">
              Track your completed purchases, review itemized receipts, and reorder items anytime.
            </p>
          </div>
          <Link to="/categories" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state-card">
            <h2 style={{ fontSize: '1.25rem' }}>No ordered products yet</h2>
            <p className="page-subtitle">
              Once you purchase a product using Buy Now or checkout from your cart, your ordered
              products will appear here.
            </p>
            <Link to="/categories" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="orders-summary-strip">
              <div className="orders-stat">
                <span className="orders-stat-label">Orders Placed</span>
                <span className="orders-stat-value tabular-nums">{orders.length}</span>
              </div>
              <div className="orders-stat">
                <span className="orders-stat-label">Items Ordered</span>
                <span className="orders-stat-value tabular-nums">{totalItemsOrdered}</span>
              </div>
              <div className="orders-stat">
                <span className="orders-stat-label">Total Spent</span>
                <span className="orders-stat-value tabular-nums">${totalSpent.toFixed(2)}</span>
              </div>
            </div>

            <div className="orders-toolbar">
              <div className="search-input-wrap" style={{ flex: '1 1 280px', maxWidth: 420 }}>
                <input
                  type="search"
                  className="form-input"
                  placeholder="Search by product name, category, or order #..."
                  aria-label="Search ordered products"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="orders-count-note tabular-nums">
                Showing {filteredOrders.length} of {orders.length}{' '}
                {orders.length === 1 ? 'order' : 'orders'}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="empty-state-card">
                <h2 style={{ fontSize: '1.15rem' }}>No matching orders</h2>
                <p className="page-subtitle">
                  Try another product name or order number.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="btn btn-primary"
                >
                  Show All Orders
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {filteredOrders.map((order) => {
                  const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <article key={order.id} className="order-detail-card">
                      <header className="order-detail-header">
                        <div className="order-detail-meta-group">
                          <div className="order-detail-id">Order #{order.id}</div>
                          <div className="order-detail-submeta">
                            <span>Placed {formattedDate}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{order.customerName}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{order.shippingAddress}</span>
                          </div>
                        </div>

                        <div className="order-detail-total-group">
                          <span className="order-status-text">{order.status || 'Order Confirmed'}</span>
                          <span className="order-detail-total tabular-nums">
                            ${Number(order.total).toFixed(2)}
                          </span>
                        </div>
                      </header>

                      <div className="order-products-list">
                        {(order.items || []).map((item) => {
                          const visual = resolveItemVisual(item);
                          const isAdded = reorderedKey === `${order.id}-${item.id}`;
                          const lineTotal = Number(item.price) * (item.quantity || 1);

                          return (
                            <div key={`${order.id}-${item.id}`} className="order-product-row">
                              <Link to={`/product/${item.id}`} className="order-product-thumb">
                                <ProductVisual
                                  image={visual.image}
                                  visualType={visual.visualType}
                                  alt={item.name}
                                  className="order-product-img"
                                />
                              </Link>

                              <div className="order-product-info">
                                <div className="order-product-category">{item.category}</div>
                                <Link to={`/product/${item.id}`} className="order-product-name">
                                  {item.name}
                                </Link>
                                <div className="order-product-qty tabular-nums">
                                  Qty: {item.quantity} &middot; ${Number(item.price).toFixed(2)} each
                                </div>
                              </div>

                              <div className="order-product-right">
                                <div className="order-product-subtotal tabular-nums">
                                  ${lineTotal.toFixed(2)}
                                </div>
                                <div className="order-product-actions">
                                  <button
                                    type="button"
                                    onClick={() => handleBuyAgain(order.id, item)}
                                    className={isAdded ? 'btn btn-accent btn-sm' : 'btn btn-outline btn-sm'}
                                  >
                                    {isAdded ? 'Added to Cart' : 'Add to Cart'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleBuyNow(item)}
                                    className="btn btn-buy-now btn-sm"
                                  >
                                    Buy Now
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <footer className="order-detail-footer tabular-nums">
                        <span>Subtotal: ${Number(order.subtotal || 0).toFixed(2)}</span>
                        <span>
                          Shipping:{' '}
                          {Number(order.shipping || 0) === 0
                            ? 'Free'
                            : `$${Number(order.shipping).toFixed(2)}`}
                        </span>
                        <strong>Total Paid: ${Number(order.total || 0).toFixed(2)}</strong>
                      </footer>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
