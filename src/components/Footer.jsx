import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="footer">
      <div className="footer-accent-bar" aria-hidden="true" />
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-link" aria-label="TrendBasket Home">
              <span className="footer-brand-mark" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 10h14l-1.5 9h-11L5 10z" />
                  <path d="M9 10l2.5-5" />
                  <path d="M15 10l-2.5-5" />
                  <path d="M3 10h18" />
                </svg>
              </span>
              <span className="footer-brand">TrendBasket</span>
            </Link>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-links footer-links-two-col">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/categories">Categories</Link>
              </li>
              <li>
                <Link to="/wishlist">Wishlist</Link>
              </li>
              <li>
                <Link to="/orders">Orders</Link>
              </li>
              <li>
                <Link to="/cart">Cart</Link>
              </li>
              <li>
                <Link to="/profile">Account</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Customer Care</h3>
            <ul className="footer-care-list">
              <li>
                Email:{' '}
                <a href="mailto:TrendBasket@gmail.com" className="footer-care-link">
                  TrendBasket@gmail.com
                </a>
              </li>
              <li>
                Support:{' '}
                <a href="tel:+919876543210" className="footer-care-link">
                  +91 9876543210
                </a>
              </li>
              <li>Hours: Mon - Sat, 8:00 AM - 8:00 PM</li>
              <li>Hyderabad, Telangana</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-copyright">
            &copy; {currentYear} TrendBasket. All rights reserved.
          </span>

          <button
            type="button"
            className="footer-back-top"
            onClick={handleBackToTop}
            aria-label="Back to top"
          >
            <span>Back to top</span>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m18 15-6-6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
