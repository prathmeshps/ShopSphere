import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FiHeart,
  FiShoppingCart,
  FiZap,
  FiMapPin,
  FiShield,
  FiTruck,
  FiRotateCcw,
  FiEdit,
  FiTrash2,
  FiCheck,
} from 'react-icons/fi';
import RatingStars from '../components/RatingStars';
import Modal from '../components/Modal';
import { ProductDetailSkeleton } from '../components/SkeletonLoader';
import ProductCard from '../components/ProductCard';
import { productService } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [postalCodeInput, setPostalCodeInput] = useState('97477');
  const [estimatedDelivery, setEstimatedDelivery] = useState('Tomorrow, 8 AM - 8 PM');

  // Review Modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const data = await productService.getProductById(id);
        setProduct(data);

        // Fetch reviews
        const revs = await productService.getProductReviews(id);
        setReviews(revs);

        // Fetch related products
        if (data.categoryId) {
          const rel = await productService.getRelatedProducts(data.categoryId, data.id, 4);
          setRelated(rel);
        }
      } catch (err) {
        console.error('Failed to load product details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
    window.scrollTo(0, 0);
  }, [id]);

  const handleDeliveryCheck = (e) => {
    e.preventDefault();
    if (postalCodeInput.trim().length >= 5) {
      setEstimatedDelivery('Delivered in 1-2 business days to ' + postalCodeInput.trim());
      showToast('Delivery estimated updated for ' + postalCodeInput.trim(), 'info');
    }
  };

  const handleAddToCart = async () => {
    if (!product || !product.inStock) return;
    const ok = await addToCart(product.id, selectedQuantity);
    if (ok) {
      // Success feedback handled in context
    }
  };

  const handleBuyNow = async () => {
    if (!product || !product.inStock) return;
    const ok = await addToCart(product.id, selectedQuantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  const openReviewModal = (existing = null) => {
    if (!isAuthenticated) {
      showToast('Please sign in to write a review', 'error');
      navigate('/login');
      return;
    }
    if (existing) {
      setEditingReviewId(existing.id);
      setReviewRating(existing.rating);
      setReviewComment(existing.comment);
    } else {
      setEditingReviewId(null);
      setReviewRating(5);
      setReviewComment('');
    }
    setReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      showToast('Please write a review comment', 'error');
      return;
    }
    try {
      setSubmittingReview(true);
      if (editingReviewId) {
        const updated = await productService.updateReview(editingReviewId, {
          rating: reviewRating,
          comment: reviewComment,
        });
        setReviews((prev) => prev.map((r) => (r.id === editingReviewId ? updated : r)));
        showToast('Review updated successfully!', 'success');
      } else {
        const created = await productService.addReview(product.id, {
          rating: reviewRating,
          comment: reviewComment,
        });
        setReviews((prev) => [created, ...prev]);
        showToast('Review submitted successfully!', 'success');
      }
      setReviewModalOpen(false);
      // Refresh product to update average rating
      const refreshedProd = await productService.getProductById(product.id);
      setProduct(refreshedProd);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit review';
      showToast(msg, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await productService.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('Review deleted', 'info');
      const refreshedProd = await productService.getProductById(product.id);
      setProduct(refreshedProd);
    } catch (err) {
      showToast('Failed to delete review', 'error');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '24px 16px' }}>
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: '16px' }}>
          Back to Catalog
        </Link>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const hasDiscount = product.discountPercentage > 0;
  const userOwnReview = reviews.find((r) => r.owner || (user && r.userId === user.id));

  return (
    <div className="container" style={{ padding: '20px 16px 60px' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#565959', marginBottom: '16px' }}>
        <Link to="/">Home</Link> &rsaquo;{' '}
        <Link to={`/catalog?categoryId=${product.categoryId}`}>{product.categoryName}</Link> &rsaquo;{' '}
        <span style={{ color: '#0f1111', fontWeight: 600 }}>{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 460px) 1fr minmax(260px, 300px)',
          gap: '32px',
          alignItems: 'start',
          marginBottom: '48px',
        }}
      >
        {/* Left Column: Image */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              border: '1px solid #d5d9d9',
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '420px',
              position: 'relative',
            }}
          >
            {hasDiscount && (
              <span
                className="badge badge-deal"
                style={{ position: 'absolute', top: 16, left: 16 }}
              >
                {Math.round(product.discountPercentage)}% OFF
              </span>
            )}
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>

        {/* Middle Column: Details & Specs */}
        <div>
          {product.brand && (
            <div style={{ fontSize: '13px', color: '#007185', fontWeight: 600, marginBottom: '4px' }}>
              Brand: {product.brand}
            </div>
          )}
          <h1 style={{ fontSize: '24px', fontWeight: 700, lineHeight: 1.3, marginBottom: '12px' }}>
            {product.name}
          </h1>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <RatingStars rating={product.rating} count={product.numReviews} size={15} />
            <span style={{ color: '#565959', fontSize: '13px' }}>|</span>
            <span style={{ color: '#007185', fontSize: '13px', fontWeight: 500 }}>
              {product.numReviews} customer ratings
            </span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #e7e7e7', marginBottom: '16px' }} />

          {/* Price Box */}
          <div style={{ marginBottom: '16px' }}>
            {hasDiscount && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ color: '#cc0c39', fontSize: '24px', fontWeight: 400 }}>
                  -{Math.round(product.discountPercentage)}%
                </span>
                <span style={{ fontSize: '28px', fontWeight: 800 }}>
                  ${Number(product.discountedPrice).toFixed(2)}
                </span>
              </div>
            )}
            {!hasDiscount && (
              <div style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>
                ${Number(product.price).toFixed(2)}
              </div>
            )}
            {hasDiscount && (
              <div style={{ fontSize: '13px', color: '#565959' }}>
                Typical price: <span style={{ textDecoration: 'line-through' }}>${Number(product.price).toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Features Highlights */}
          <div
            style={{
              display: 'flex',
              gap: '16px',
              padding: '12px 16px',
              backgroundColor: '#f7fafa',
              borderRadius: '8px',
              border: '1px solid #d5d9d9',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <FiTruck color="#007185" size={18} />
              <span>Fast Doorstep Delivery</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <FiRotateCcw color="#007185" size={18} />
              <span>30-Day Returns</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <FiShield color="#007185" size={18} />
              <span>Secure Transaction</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>About this item</h3>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#333333' }}>
              {product.description}
            </p>
          </div>
        </div>

        {/* Right Column: Buy Box */}
        <div className="card" style={{ padding: '20px', position: 'sticky', top: '100px' }}>
          <div style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
            ${Number(product.discountedPrice || product.price).toFixed(2)}
          </div>

          <div style={{ fontSize: '13px', marginBottom: '12px' }}>
            <span style={{ color: '#007185', fontWeight: 600 }}>FREE delivery</span>{' '}
            <strong>{estimatedDelivery}</strong>
          </div>

          {/* Delivery Postal code input */}
          <form onSubmit={handleDeliveryCheck} style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
            <input
              type="text"
              className="form-input"
              value={postalCodeInput}
              onChange={(e) => setPostalCodeInput(e.target.value)}
              placeholder="Zip code"
              style={{ padding: '5px 8px', fontSize: '12px' }}
            />
            <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '5px 10px' }}>
              Update
            </button>
          </form>

          {/* Stock Indicator */}
          <div style={{ marginBottom: '16px' }}>
            {product.inStock ? (
              <div>
                <span style={{ color: '#067d62', fontSize: '16px', fontWeight: 700 }}>In Stock</span>
                {product.stockQuantity <= 5 && (
                  <div style={{ color: '#b12704', fontSize: '12px', fontWeight: 600 }}>
                    Only {product.stockQuantity} left in stock - order soon.
                  </div>
                )}
              </div>
            ) : (
              <span style={{ color: '#ba0933', fontSize: '16px', fontWeight: 700 }}>Currently unavailable</span>
            )}
          </div>

          {/* Quantity Selector */}
          {product.inStock && (
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" style={{ fontSize: '12px' }}>Quantity:</label>
              <select
                className="form-select"
                value={selectedQuantity}
                onChange={(e) => setSelectedQuantity(Number(e.target.value))}
                style={{ padding: '6px 10px' }}
                id="quantity-selector"
              >
                {[...Array(Math.min(product.stockQuantity, 5))].map((_, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {idx + 1}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            <button
              className="btn btn-primary btn-block"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              id="details-add-to-cart"
            >
              <FiShoppingCart size={16} /> Add to Cart
            </button>
            <button
              className="btn btn-buy btn-block"
              onClick={handleBuyNow}
              disabled={!product.inStock}
              id="details-buy-now"
            >
              <FiZap size={16} /> Buy Now
            </button>
          </div>

          {/* Wishlist toggle */}
          <button
            className="btn btn-secondary btn-block btn-sm"
            onClick={() => toggleWishlist(product.id)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            id="details-wishlist-toggle"
          >
            <FiHeart
              fill={inWishlist ? '#ba0933' : 'none'}
              color={inWishlist ? '#ba0933' : 'currentColor'}
              size={15}
            />
            {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
          </button>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="card" style={{ marginBottom: '40px' }} id="customer-reviews-section">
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
            <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Customer Reviews</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <RatingStars rating={product.rating} count={product.numReviews} size={16} />
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{product.rating} out of 5</span>
            </div>
          </div>

          <div>
            {userOwnReview ? (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => openReviewModal(userOwnReview)}
                id="edit-own-review-btn"
              >
                <FiEdit /> Edit Your Review
              </button>
            ) : (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => openReviewModal()}
                id="write-review-btn"
              >
                Write a Review
              </button>
            )}
          </div>
        </div>

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: '#565959' }}>
            <p>No customer reviews yet. Be the first to review this product!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  borderBottom: '1px solid #f0f0f0',
                  paddingBottom: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#d5d9d9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '13px',
                      }}
                    >
                      {rev.userName?.charAt(0) || 'U'}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>{rev.userName}</span>
                    <span
                      style={{
                        fontSize: '11px',
                        backgroundColor: '#e7f4f0',
                        color: '#067d62',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontWeight: 600,
                      }}
                    >
                      Verified Purchase
                    </span>
                  </div>

                  {(rev.owner || (user && rev.userId === user.id)) && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => openReviewModal(rev)}
                        style={{ color: '#007185', fontSize: '13px', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <FiEdit size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteReview(rev.id)}
                        style={{ color: '#ba0933', fontSize: '13px', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <FiTrash2 size={14} /> Delete
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ margin: '8px 0' }}>
                  <RatingStars rating={rev.rating} showCount={false} size={13} />
                </div>

                <p style={{ fontSize: '14px', color: '#0f1111', lineHeight: 1.5 }}>
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '16px' }}>
            Customers also viewed
          </h2>
          <div className="product-grid" style={{ marginTop: 0 }}>
            {related.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}

      {/* Review Modal Form */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={editingReviewId ? 'Edit Your Review' : 'Create Customer Review'}
      >
        <form onSubmit={handleReviewSubmit}>
          <div className="form-group">
            <label className="form-label">Overall Rating (1 to 5 Stars):</label>
            <div style={{ display: 'flex', gap: '8px', cursor: 'pointer' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setReviewRating(star)}
                  style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer' }}
                >
                  <RatingStars rating={reviewRating >= star ? 1 : 0} showCount={false} size={24} />
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Write your review:</label>
            <textarea
              className="form-textarea"
              rows="5"
              placeholder="What did you like or dislike? What was your experience using this product?"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReviewModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submittingReview}
              id="submit-review-btn"
            >
              {submittingReview ? 'Submitting...' : editingReviewId ? 'Update Review' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductDetailsPage;
