import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiCheck } from 'react-icons/fi';
import RatingStars from './RatingStars';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [imgSrc, setImgSrc] = useState(product?.imageUrl);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const inWishlist = isInWishlist(product.id);
  const hasDiscount = product.discountPercentage > 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!product.inStock || isAdding) return;
    setIsAdding(true);
    const ok = await addToCart(product.id, 1);
    setIsAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    }
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const fallbackImage =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f0f2f2"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23888" font-family="sans-serif" font-size="16">ShopSphere Product</text></svg>';

  return (
    <div className="product-card" id={`product-card-${product.id}`}>
      {/* Top badges */}
      <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 2, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {hasDiscount && (
          <span className="badge badge-deal">
            {Math.round(product.discountPercentage)}% OFF
          </span>
        )}
        {product.featured && (
          <span className="badge badge-bestseller">
            Best Seller
          </span>
        )}
      </div>

      {/* Wishlist toggle */}
      <button
        className={`card-wishlist-btn ${inWishlist ? 'active' : ''}`}
        onClick={handleWishlistToggle}
        aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        id={`wishlist-toggle-${product.id}`}
      >
        <FiHeart fill={inWishlist ? '#ba0933' : 'none'} color={inWishlist ? '#ba0933' : 'currentColor'} size={18} />
      </button>

      {/* Image */}
      <Link to={`/product/${product.id}`} className="card-image-wrap">
        <img
          src={imgSrc || fallbackImage}
          alt={product.name}
          className="card-image"
          onError={() => setImgSrc(fallbackImage)}
          loading="lazy"
        />
      </Link>

      {/* Brand & Category */}
      <div className="card-brand">{product.brand || product.categoryName}</div>

      {/* Title */}
      <Link to={`/product/${product.id}`} className="card-title" title={product.name}>
        {product.name}
      </Link>

      {/* Rating */}
      <div className="card-rating">
        <RatingStars rating={product.rating} count={product.numReviews} size={13} />
      </div>

      {/* Price */}
      <div className="card-price-row">
        <span className="price-symbol">$</span>
        <span className="price-main">
          {product.discountedPrice !== undefined ? Number(product.discountedPrice).toFixed(2) : Number(product.price).toFixed(2)}
        </span>
        {hasDiscount && (
          <>
            <span className="price-mrp">${Number(product.price).toFixed(2)}</span>
            <span className="price-discount">({Math.round(product.discountPercentage)}% off)</span>
          </>
        )}
      </div>

      {/* Stock & Delivery status */}
      <div style={{ fontSize: '12px', marginBottom: '12px' }}>
        {product.inStock ? (
          <div>
            <span style={{ color: '#007185', fontWeight: 600 }}>FREE Delivery</span>{' '}
            <span style={{ color: '#565959' }}>by ShopSphere</span>
            {product.stockQuantity <= 5 && (
              <div style={{ color: '#b12704', fontWeight: 600, marginTop: '2px' }}>
                Only {product.stockQuantity} left in stock - order soon.
              </div>
            )}
          </div>
        ) : (
          <span className="badge-outstock">Currently unavailable</span>
        )}
      </div>

      {/* Add to Cart button */}
      <div className="card-actions">
        <button
          className={`btn btn-block ${justAdded ? 'btn-secondary' : 'btn-primary'}`}
          onClick={handleAddToCart}
          disabled={!product.inStock || isAdding}
          id={`add-to-cart-btn-${product.id}`}
        >
          {justAdded ? (
            <>
              <FiCheck color="#067d62" /> Added
            </>
          ) : product.inStock ? (
            <>
              <FiShoppingCart size={15} /> Add to Cart
            </>
          ) : (
            'Out of Stock'
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
