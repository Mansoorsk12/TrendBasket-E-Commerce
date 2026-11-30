import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const { orders } = useCart();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function startEditing() {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setAddress(user?.address || '');
    setErrorMessage('');
    setSuccessMessage('');
    setIsEditing(true);
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setErrorMessage('Full name must be at least 2 characters long.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim(),
        address: address.trim(),
      });
      setIsEditing(false);
      setSuccessMessage('Your profile has been updated.');
    } catch (err) {
      setErrorMessage(err.message || 'Unable to update profile.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const formattedJoinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recent';

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Account</h1>
          <p className="page-subtitle">
            Manage your profile information and review your order history.
          </p>
        </div>

        <div className="profile-grid">
          <div className="panel-card">
            <div className="panel-header">
              <h2>Profile Information</h2>
              {!isEditing && (
                <button type="button" onClick={startEditing} className="btn btn-outline btn-sm">
                  Edit Profile
                </button>
              )}
            </div>

            {successMessage && (
              <div className="alert alert-success" role="status">
                {successMessage}
              </div>
            )}

            {errorMessage && (
              <div className="alert alert-error" role="alert">
                {errorMessage}
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="auth-form">
                <div className="form-group">
                  <label htmlFor="profile-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="profile-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="profile-phone" className="form-label">
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    className="form-input"
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="profile-address" className="form-label">
                    Default Shipping Address
                  </label>
                  <input
                    id="profile-address"
                    type="text"
                    className="form-input"
                    placeholder="Street, City, Postal Code"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="info-list">
                <div className="info-row">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">{user?.name}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email Address</span>
                  <span className="info-value">{user?.email}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Phone Number</span>
                  <span className="info-value">{user?.phone || 'Not provided yet'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Default Shipping Address</span>
                  <span className="info-value">{user?.address || 'Not provided yet'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Member Since</span>
                  <span className="info-value">{formattedJoinDate}</span>
                </div>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
              <button type="button" onClick={handleLogout} className="btn btn-danger-outline">
                Logout
              </button>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-header">
              <h2>Order History</h2>
              <Link to="/orders" className="section-link">
                Ordered Products &rarr;
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="page-subtitle">
                You have not placed any orders yet. Add items to your cart and complete checkout to
                see them listed here.
              </p>
            ) : (
              <div className="order-history-list">
                {orders.map((order) => (
                  <div key={order.id} className="order-card">
                    <div className="order-card-top">
                      <span>Order #{order.id}</span>
                      <span className="tabular-nums">{formatINR(order.total)}</span>
                    </div>
                    <div className="order-card-meta">
                      {order.status} &middot;{' '}
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
                    <ul className="order-items-summary">
                      {order.items.map((item) => (
                        <li key={`${order.id}-${item.id}`} className="tabular-nums">
                          {item.quantity} x {item.name} ({formatINR(item.price * item.quantity)})
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
