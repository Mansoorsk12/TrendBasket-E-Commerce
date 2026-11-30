import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  async function handleLogout() {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/categories?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/categories');
    }
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMobileMenu}>
          <span className="brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 10h14l-1.5 9h-11L5 10z" />
              <path d="M9 10l2.5-5" />
              <path d="M15 10l-2.5-5" />
              <path d="M3 10h18" />
            </svg>
          </span>
          TrendBasket
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            Home
          </NavLink>
          <NavLink
            to="/categories"
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            Categories
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            Orders
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            {isAuthenticated && user ? user.name.split(' ')[0] : 'Account'}
          </NavLink>
        </nav>

        <form className="nav-search-form" onSubmit={handleSearchSubmit} role="search">
          <input
            type="search"
            className="nav-search-input"
            placeholder="Search products..."
            aria-label="Search products"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button type="submit" className="nav-search-btn" aria-label="Submit search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </form>

        <div className="nav-actions">
          <NavLink
            to="/wishlist"
            className={({ isActive }) =>
              isActive ? 'nav-wishlist-link nav-wishlist-link-active' : 'nav-wishlist-link'
            }
            aria-label={`Saved wishlist (${wishlistCount} items)`}
            title="Saved Wishlist"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill={wishlistCount > 0 ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span className="tabular-nums">{wishlistCount}</span>
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              isActive ? 'nav-cart-link nav-cart-link-active' : 'nav-cart-link'
            }
            aria-label={`Shopping cart (${cartCount} items)`}
            title="Shopping Cart"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span className="tabular-nums">{cartCount}</span>
          </NavLink>
          <ThemeToggle />
          {isAuthenticated ? (
            <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}
        </div>

        <div className="mobile-header-controls">
          <NavLink
            to="/wishlist"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              isActive ? 'nav-wishlist-link nav-wishlist-link-active' : 'nav-wishlist-link'
            }
            aria-label={`Saved wishlist (${wishlistCount} items)`}
            title="Saved Wishlist"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill={wishlistCount > 0 ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span className="tabular-nums">{wishlistCount}</span>
          </NavLink>
          <NavLink
            to="/cart"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              isActive ? 'nav-cart-link nav-cart-link-active' : 'nav-cart-link'
            }
            aria-label={`Shopping cart (${cartCount} items)`}
            title="Shopping Cart"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span className="tabular-nums">{cartCount}</span>
          </NavLink>
          <ThemeToggle />
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div className={mobileMenuOpen ? 'mobile-drawer mobile-drawer-open' : 'mobile-drawer'}>
        <form className="nav-search-form nav-search-form-mobile" onSubmit={handleSearchSubmit} role="search">
          <input
            type="search"
            className="nav-search-input"
            placeholder="Search products..."
            aria-label="Search products"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button type="submit" className="nav-search-btn" aria-label="Submit search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </form>
        <NavLink
          to="/"
          end
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            isActive ? 'mobile-drawer-link mobile-drawer-link-active' : 'mobile-drawer-link'
          }
        >
          Home
        </NavLink>
        <NavLink
          to="/categories"
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            isActive ? 'mobile-drawer-link mobile-drawer-link-active' : 'mobile-drawer-link'
          }
        >
          Categories
        </NavLink>
        <NavLink
          to="/cart"
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            isActive ? 'mobile-drawer-link mobile-drawer-link-active' : 'mobile-drawer-link'
          }
        >
          Cart (<span className="tabular-nums">{cartCount}</span>)
        </NavLink>
        <NavLink
          to="/wishlist"
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            isActive ? 'mobile-drawer-link mobile-drawer-link-active' : 'mobile-drawer-link'
          }
        >
          Wishlist (<span className="tabular-nums">{wishlistCount}</span>)
        </NavLink>
        <NavLink
          to="/orders"
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            isActive ? 'mobile-drawer-link mobile-drawer-link-active' : 'mobile-drawer-link'
          }
        >
          Ordered Products
        </NavLink>
        <NavLink
          to="/profile"
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            isActive ? 'mobile-drawer-link mobile-drawer-link-active' : 'mobile-drawer-link'
          }
        >
          Account
        </NavLink>
        {isAuthenticated ? (
          <button type="button" onClick={handleLogout} className="btn btn-outline">
            Logout
          </button>
        ) : (
          <Link to="/login" onClick={closeMobileMenu} className="btn btn-primary">
            Login
          </Link>
        )}
      </div>
    </header>
  );
}
