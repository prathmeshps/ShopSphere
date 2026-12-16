import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiHeart, FiCheckCircle, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const CartPage = () => {
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleMoveToWishlist = (item) => {
    if (!isInWishlist(item.productId)) {
      toggleWishlist(item.productId);
    }
    removeItem(item.id);
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '40px 16px', maxWidth: '800px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <FiShoppingCart size={48} color="#007185" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>
            Your ShopSphere Cart is waiting
          </h2>
          <p style={{ color: '#565959', fontSize: '14px', marginBottom: '24px' }}>
            Sign in to see items you may have added or saved on another device.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <Link to="/login" className="btn btn-primary btn-lg" id="cart-login-btn">
              Sign In to Your Account
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Sign Up Now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart?.items || cart.items.length === 0;

  return (
    <div className="container" style={{ padding: '24px 16px 60px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isEmpty ? '1fr' : '1fr 340px',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Cart items */}
        <div className="card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              borderBottom: '1px solid #ddd',
              paddingBottom: '12px',
              marginBottom: '16px',
            }}
          >
            <h1 style={{ fontSize: '26px', fontWeight: 800 }}>Shopping Cart</h1>
            {!isEmpty && (
              <span style={{ fontSize: '14px', color: '#565959' }}>Price</span>
            )}
          </div>

          {isEmpty ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <FiShoppingCart size={48} color="#d5d9d9" style={{ marginBottom: '16px' }} />
              <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>
                Your ShopSphere Cart is empty
              </h2>
              <p style={{ color: '#565959', fontSize: '14px', marginBottom: '20px' }}>
                Check your saved wishlist items or discover top deals.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                <Link to="/catalog" className="btn btn-primary" id="continue-shopping-btn">
                  Shop today's deals
                </Link>
                <Link to="/wishlist" className="btn btn-secondary">
                  View your wishlist
                </Link>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr auto',
                    gap: '20px',
                    padding: '20px 0',
                    borderBottom: '1px solid #eee',
                    alignItems: 'start',
                  }}
                  id={`cart-item-${item.id}`}
                >
                  {/* Thumbnail */}
                  <Link
                    to={`/product/${item.productId}`}
                    style={{
                      height: '120px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#f9f9f9',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      padding: '8px',
                    }}
                  >
                    <img
                      src={item.productImageUrl}
                      alt={item.productName}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                  </Link>

                  {/* Details & Controls */}
                  <div>
                    <Link
                      to={`/product/${item.productId}`}
                      style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: '#0f1111',
                        lineHeight: 1.3,
                        display: 'inline-block',
                        marginBottom: '6px',
                      }}
                    >
                      {item.productName}
                    </Link>

                    <div style={{ fontSize: '12px', color: '#067d62', fontWeight: 600, marginBottom: '10px' }}>
                      In Stock
                    </div>

                    {/* Quantity controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid #d5d9d9',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          backgroundColor: '#f0f2f2',
                        }}
                      >
                        <button
                          style={{
                            padding: '6px 12px',
                            background: '#f0f2f2',
                            fontWeight: 700,
                            fontSize: '14px',
                          }}
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span
                          style={{
                            padding: '6px 14px',
                            background: '#ffffff',
                            fontSize: '14px',
                            fontWeight: 600,
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          style={{
                            padding: '6px 12px',
                            background: '#f0f2f2',
                            fontWeight: 700,
                            fontSize: '14px',
                          }}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stockAvailable}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <span style={{ color: '#d5d9d9' }}>|</span>

                      <button
                        onClick={() => removeItem(item.id)}
                        style={{ color: '#007185', fontSize: '13px', display: 'flex', alignItems: 'center', gap: 4 }}
                        id={`delete-cart-item-${item.id}`}
                      >
                        <FiTrash2 size={13} /> Delete
                      </button>

                      <span style={{ color: '#d5d9d9' }}>|</span>

                      <button
                        onClick={() => handleMoveToWishlist(item)}
                        style={{ color: '#007185', fontSize: '13px', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <FiHeart size={13} /> Save for later
                      </button>
                    </div>
                  </div>

                  {/* Price */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800 }}>
                      ${Number(item.subtotal).toFixed(2)}
                    </div>
                    {item.quantity > 1 && (
                      <div style={{ fontSize: '12px', color: '#565959' }}>
                        (${Number(item.discountedPrice).toFixed(2)} each)
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                <button
                  onClick={clearCart}
                  style={{ color: '#ba0933', fontSize: '13px', fontWeight: 500 }}
                  id="clear-cart-btn"
                >
                  Clear all items
                </button>
                <div style={{ fontSize: '18px', fontWeight: 600 }}>
                  Subtotal ({cart.totalItems} items):{' '}
                  <strong style={{ fontSize: '20px' }}>${Number(cart.subtotal).toFixed(2)}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Checkout Summary Box */}
        {!isEmpty && (
          <div className="card" style={{ padding: '24px', position: 'sticky', top: '100px' }}>
            {/* Free Shipping Meter */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                backgroundColor: cart.freeShippingEligible ? '#e7f4f0' : '#fff8e7',
                borderRadius: '6px',
                marginBottom: '16px',
                fontSize: '13px',
              }}
            >
              <FiCheckCircle
                color={cart.freeShippingEligible ? '#067d62' : '#e67a00'}
                size={18}
              />
              <span style={{ color: cart.freeShippingEligible ? '#067d62' : '#855000', fontWeight: 600 }}>
                {cart.freeShippingEligible
                  ? 'Your order qualifies for FREE Delivery!'
                  : `Add $${(35 - Number(cart.subtotal)).toFixed(2)} more for FREE Delivery`}
              </span>
            </div>

            <div style={{ fontSize: '18px', marginBottom: '8px' }}>
              Subtotal ({cart.totalItems} items):{' '}
              <strong style={{ fontSize: '22px' }}>${Number(cart.subtotal).toFixed(2)}</strong>
            </div>

            <div style={{ fontSize: '13px', color: '#565959', marginBottom: '20px' }}>
              Shipping fee:{' '}
              {Number(cart.shippingCharge) === 0 ? (
                <strong style={{ color: '#067d62' }}>FREE</strong>
              ) : (
                `$${Number(cart.shippingCharge).toFixed(2)}`
              )}
            </div>

            <button
              className="btn btn-primary btn-block btn-lg"
              onClick={() => navigate('/checkout')}
              id="proceed-to-checkout-btn"
            >
              Proceed to checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
