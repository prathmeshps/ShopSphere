import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiShoppingCart,
  FiHeart,
  FiMapPin,
  FiUser,
  FiChevronDown,
  FiLogOut,
  FiPackage,
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { categoryService } from '../services/productService';

const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await categoryService.getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to load categories in header:', err);
      }
    };
    fetchCats();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('query', searchQuery.trim());
    }
    if (selectedCategory) {
      params.set('categoryId', selectedCategory);
    }
    navigate(`/catalog?${params.toString()}`);
  };

  return (
    <header className="header-main">
      <div className="header-top">
        {/* Brand Logo */}
        <Link to="/" className="header-logo" id="logo-link">
          <div className="brand-title">
            Shop<span>Sphere</span>
            <div className="brand-dot" />
          </div>
        </Link>

        {/* Location Selector */}
        <div className="header-location" onClick={() => navigate('/orders')}>
          <FiMapPin size={18} color="#ffffff" style={{ marginTop: '4px' }} />
          <div className="location-text">
            <span className="location-text-top">
              {isAuthenticated ? `Deliver to ${user?.name?.split(' ')[0]}` : 'Deliver to'}
            </span>
            <span className="location-text-bottom">
              {isAuthenticated ? 'Springfield 97477' : 'Select address'}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <form className="header-search" onSubmit={handleSearch}>
          <select
            className="search-category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Select Category"
          >
            <option value="">All Departments</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="search-input"
            placeholder="Search ShopSphere products, electronics, books & more..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="search-input"
          />
          <button type="submit" className="search-btn" id="search-button" aria-label="Search">
            <FiSearch />
          </button>
        </form>

        {/* Navigation Items */}
        <div className="header-nav">
          {/* Account & Lists */}
          <div
            className="header-nav-item"
            ref={menuRef}
            onClick={() => setShowAccountMenu((prev) => !prev)}
            style={{ position: 'relative' }}
            id="account-menu-trigger"
          >
            <span className="nav-item-top">
              Hello, {isAuthenticated ? user?.name?.split(' ')[0] : 'sign in'}
            </span>
            <span className="nav-item-bottom">
              Account & Lists <FiChevronDown size={14} />
            </span>

            {/* Dropdown Menu */}
            {showAccountMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  backgroundColor: '#ffffff',
                  color: '#0f1111',
                  borderRadius: '8px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                  padding: '16px',
                  width: '260px',
                  zIndex: 200,
                  border: '1px solid #d5d9d9',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {!isAuthenticated ? (
                  <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                    <Link
                      to="/login"
                      className="btn btn-primary btn-block"
                      onClick={() => setShowAccountMenu(false)}
                      id="menu-sign-in-btn"
                    >
                      Sign In
                    </Link>
                    <div style={{ fontSize: '12px', marginTop: '10px' }}>
                      New customer?{' '}
                      <Link
                        to="/register"
                        style={{ color: '#007185' }}
                        onClick={() => setShowAccountMenu(false)}
                      >
                        Start here.
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div style={{ borderBottom: '1px solid #eee', paddingBottom: '12px', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 700, fontSize: '15px' }}>{user?.name}</div>
                    <div style={{ fontSize: '12px', color: '#565959' }}>{user?.email}</div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                  {isAuthenticated && (
                    <>
                      <Link
                        to="/orders"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0f1111' }}
                        onClick={() => setShowAccountMenu(false)}
                      >
                        <FiPackage color="#555" /> Your Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0f1111' }}
                        onClick={() => setShowAccountMenu(false)}
                      >
                        <FiHeart color="#555" /> Your Wishlist
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            color: '#ba0933',
                            fontWeight: 600,
                          }}
                          onClick={() => setShowAccountMenu(false)}
                          id="admin-dashboard-link"
                        >
                          <FiShield color="#ba0933" /> Admin Dashboard
                        </Link>
                      )}
                      <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '4px 0' }} />
                      <button
                        onClick={() => {
                          logout();
                          setShowAccountMenu(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          color: '#ba0933',
                          fontSize: '13px',
                          fontWeight: 500,
                          textAlign: 'left',
                          padding: 0,
                        }}
                      >
                        <FiLogOut /> Sign Out
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Orders */}
          <Link to="/orders" className="header-nav-item" id="nav-orders-link">
            <span className="nav-item-top">Returns</span>
            <span className="nav-item-bottom">& Orders</span>
          </Link>

          {/* Wishlist */}
          <Link to="/wishlist" className="header-nav-item" id="nav-wishlist-link">
            <span className="nav-item-top">Your</span>
            <span className="nav-item-bottom" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiHeart size={14} color="#febd69" /> Wishlist
            </span>
          </Link>

          {/* Cart with Item Counter */}
          <Link to="/cart" className="header-cart" id="header-cart-link">
            <div className="cart-icon-container">
              <FiShoppingCart size={28} />
              <span className="cart-badge" id="cart-count-badge">
                {cart?.totalItems || 0}
              </span>
            </div>
            <span className="nav-item-bottom" style={{ marginTop: '10px' }}>Cart</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
