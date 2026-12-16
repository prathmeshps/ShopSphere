import React from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const WishlistPage = () => {
  const { wishlist, loading, toggleWishlist, moveToCart } = useWishlist();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '60px 16px', maxWidth: '600px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '40px' }}>
          <FiHeart size={44} color="#007185" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Your Wishlist</h2>
          <p style={{ color: '#565959', fontSize: '14px', marginBottom: '20px' }}>
            Sign in to view and manage your saved items.
          </p>
          <Link to="/login" className="btn btn-primary btn-lg">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '24px 16px 60px' }}>
      <div className="card" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #eee',
            paddingBottom: '16px',
            marginBottom: '20px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Your Saved Wishlist</h1>
            <p style={{ fontSize: '13px', color: '#565959' }}>
              {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
            </p>
          </div>
          <Link to="/catalog" className="btn btn-secondary btn-sm">
            Continue Shopping
          </Link>
        </div>

        {wishlist.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <FiHeart size={48} color="#d5d9d9" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
              Your wishlist is currently empty
            </h3>
            <p style={{ color: '#565959', fontSize: '14px', marginBottom: '24px' }}>
              Explore products and click the heart icon on any card to save items for later!
            </p>
            <Link to="/catalog" className="btn btn-primary" id="explore-catalog-btn">
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {wishlist.map((item) => (
              <div
                key={item.id}
                style={{
                  border: '1px solid #e7e7e7',
                  borderRadius: '8px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  background: '#ffffff',
                }}
                id={`wishlist-item-${item.productId}`}
              >
                {/* Image */}
                <Link
                  to={`/product/${item.productId}`}
                  style={{
                    height: '180px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#fafafa',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={item.productImageUrl}
                    alt={item.productName}
                    style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }}
                  />
                </Link>

                {/* Title */}
                <Link
                  to={`/product/${item.productId}`}
                  style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#0f1111',
                    marginBottom: '8px',
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {item.productName}
                </Link>

                {/* Price */}
                <div style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px', marginTop: 'auto' }}>
                  ${Number(item.discountedPrice || item.price).toFixed(2)}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => moveToCart(item.productId)}
                    id={`wishlist-move-to-cart-${item.productId}`}
                  >
                    <FiShoppingCart size={14} /> Move to Cart
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => toggleWishlist(item.productId)}
                    title="Remove from Wishlist"
                    aria-label="Remove item"
                  >
                    <FiTrash2 size={14} color="#ba0933" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
