import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const accountMenuRef = useRef(null);
  const accountTriggerRef = useRef(null);

  const isAccountRoute =
    location.pathname.startsWith('/profile') ||
    location.pathname === '/login' ||
    location.pathname === '/signup';

  useEffect(() => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    setMobileAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!accountMenuOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        accountTriggerRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

  async function handleLogout() {
    setAccountMenuOpen(false);
    setMobileAccountOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
    setMobileAccountOpen(false);
  }

  function closeAccountMenu() {
    setAccountMenuOpen(false);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    if (trimmed) {
      navigate(`/categories?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/categories');
    }
  }

  const accountLabel = isAuthenticated && user ? user.name.split(' ')[0] : 'Account';
  const accountInitial =
    isAuthenticated && user?.name ? user.name.trim().charAt(0).toUpperCase() : null;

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

          <div className="nav-account-dropdown" ref={accountMenuRef}>
            <button
              ref={accountTriggerRef}
              type="button"
              className={
                accountMenuOpen || isAccountRoute
                  ? 'nav-account-trigger nav-account-trigger-active'
                  : 'nav-account-trigger'
              }
              aria-haspopup="menu"
              aria-expanded={accountMenuOpen}
              aria-label="Account menu"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
            >
              <span className="nav-account-avatar" aria-hidden="true">
                {accountInitial ? (
                  accountInitial
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </span>
              <span className="nav-account-label">{accountLabel}</span>
              <svg
                className={accountMenuOpen ? 'nav-account-chevron nav-account-chevron-open' : 'nav-account-chevron'}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {accountMenuOpen && (
              <div className="nav-account-menu" role="menu" aria-label="Account options">
                {isAuthenticated && user ? (
                  <>
                    <div className="nav-account-menu-header">
                      <span className="nav-account-menu-name">{user.name}</span>
                      <span className="nav-account-menu-email">{user.email}</span>
                    </div>
                    <div className="nav-account-menu-divider" role="separator" />
                    <Link
                      to="/profile"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      My Account
                    </Link>
                    <Link
                      to="/orders"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M16.5 9.4 7.55 4.24" />
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                        <polyline points="3.29 7 12 12 20.71 7" />
                        <line x1="12" x2="12" y1="22" y2="12" />
                      </svg>
                      Ordered Products
                    </Link>
                    <Link
                      to="/wishlist"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      Saved Wishlist
                    </Link>
                    <div className="nav-account-menu-divider" role="separator" />
                    <button
                      type="button"
                      className="nav-account-menu-item nav-account-menu-logout"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" x2="9" y1="12" y2="12" />
                      </svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <div className="nav-account-menu-header">
                      <span className="nav-account-menu-name">Your Account</span>
                      <span className="nav-account-menu-email">Sign in or create an account</span>
                    </div>
                    <div className="nav-account-menu-divider" role="separator" />
                    <Link
                      to="/login"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                        <polyline points="10 17 15 12 10 7" />
                        <line x1="15" x2="3" y1="12" y2="12" />
                      </svg>
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <line x1="19" x2="19" y1="8" y2="14" />
                        <line x1="22" x2="16" y1="11" y2="11" />
                      </svg>
                      Sign Up
                    </Link>
                    <div className="nav-account-menu-divider" role="separator" />
                    <Link
                      to="/profile"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      My Account
                    </Link>
                    <Link
                      to="/orders"
                      className="nav-account-menu-item"
                      role="menuitem"
                      onClick={closeAccountMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M16.5 9.4 7.55 4.24" />
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                        <polyline points="3.29 7 12 12 20.71 7" />
                        <line x1="12" x2="12" y1="22" y2="12" />
                      </svg>
                      Ordered Products
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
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

        <div className="mobile-account-dropdown">
          <button
            type="button"
            className="mobile-account-trigger"
            aria-expanded={mobileAccountOpen}
            onClick={() => setMobileAccountOpen((prev) => !prev)}
          >
            <span className="mobile-account-trigger-left">
              <span className="nav-account-avatar" aria-hidden="true">
                {accountInitial ? (
                  accountInitial
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </span>
              <span>{accountLabel}</span>
            </span>
            <svg
              className={mobileAccountOpen ? 'nav-account-chevron nav-account-chevron-open' : 'nav-account-chevron'}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {mobileAccountOpen && (
            <div className="mobile-account-submenu">
              <NavLink
                to="/profile"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  isActive ? 'mobile-account-subitem mobile-drawer-link-active' : 'mobile-account-subitem'
                }
              >
                My Account
              </NavLink>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mobile-account-subitem mobile-account-logout"
                >
                  Logout
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={closeMobileMenu} className="mobile-account-subitem">
                    Login
                  </Link>
                  <Link to="/signup" onClick={closeMobileMenu} className="mobile-account-subitem">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
