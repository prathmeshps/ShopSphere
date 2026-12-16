import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HeroBanner from '../components/HeroBanner';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { productService, categoryService } from '../services/productService';

const catalogCategoryNames = new Set([
  'Mobiles', 'Laptops', 'Electronics', "Men's Fashion", "Women's Fashion",
  'Home & Kitchen', 'Beauty & Personal Care', 'Books', 'Sports & Fitness', 'Grocery',
]);

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [featured, dealProducts, rated, arrivals, cats] = await Promise.all([
          productService.getFeaturedProducts(),
          productService.getDeals(8),
          productService.getTopRatedProducts(8),
          productService.getNewArrivals(8),
          categoryService.getAllCategories(),
        ]);
        setFeaturedProducts(featured);
        setDeals(dealProducts);
        setTopRated(rated);
        setNewArrivals(arrivals);
        setCategories(cats);
      } catch (error) {
        console.error('Failed to load home page catalog data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* Promotional Hero Slider */}
      <HeroBanner />

      <div className="container" style={{ position: 'relative', marginTop: '-60px', zIndex: 10 }}>
        {/* Amazon-style 4-quadrant Category Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '32px',
          }}
        >
          {categories.filter((cat) => catalogCategoryNames.has(cat.name)).map((cat) => (
            <div key={cat.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <h2 style={{ fontSize: '19px', fontWeight: 700, marginBottom: '12px' }}>{cat.name}</h2>
              <div
                style={{
                  height: '240px',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  marginBottom: '14px',
                  backgroundColor: '#f5f5f5',
                }}
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <p style={{ fontSize: '13px', color: '#565959', marginBottom: '14px', flex: 1 }}>
                {cat.description}
              </p>
              <Link
                to={`/catalog?categoryId=${cat.id}`}
                style={{ fontSize: '13px', fontWeight: 600, color: '#007185' }}
              >
                Shop all {cat.name} &rarr;
              </Link>
            </div>
          ))}
        </div>

        {/* Featured Products Section */}
        <section style={{ marginBottom: '36px' }}>
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: '16px',
                borderBottom: '1px solid #eee',
                paddingBottom: '10px',
              }}
            >
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Best Sellers</h2>
                <p style={{ fontSize: '13px', color: '#565959' }}>Popular picks across the ShopSphere catalog</p>
              </div>
              <Link to="/catalog?sort=rating" style={{ fontSize: '14px', fontWeight: 600 }}>
                Shop best sellers
              </Link>
            </div>

            {loading ? (
              <div className="product-grid">
                {[...Array(4)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="product-grid">
                {featuredProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Today's Deals Section */}
        <section style={{ marginBottom: '36px' }}>
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: '16px',
                borderBottom: '1px solid #eee',
                paddingBottom: '10px',
              }}
            >
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Today's Deals</h2>
                <p style={{ fontSize: '13px', color: '#565959' }}>Current offers, ordered by discount</p>
              </div>
              <Link to="/catalog?sort=rating" style={{ fontSize: '14px', fontWeight: 600 }}>
                Browse deals
              </Link>
            </div>

            {loading ? (
              <div className="product-grid">
                {[...Array(4)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="product-grid">
                {deals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Top Rated Picks Section */}
        <section style={{ marginBottom: '36px' }}>
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: '16px',
                borderBottom: '1px solid #eee',
                paddingBottom: '10px',
              }}
            >
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Trending Products</h2>
                <p style={{ fontSize: '13px', color: '#565959' }}>Products with 4.5+ star reviews and customer trust</p>
              </div>
              <Link to="/catalog" style={{ fontSize: '14px', fontWeight: 600 }}>
                Explore catalog
              </Link>
            </div>

            {loading ? (
              <div className="product-grid">
                {[...Array(4)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="product-grid">
                {topRated.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* New Arrivals Section */}
        <section>
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: '16px',
                borderBottom: '1px solid #eee',
                paddingBottom: '10px',
              }}
            >
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>New Arrivals</h2>
                <p style={{ fontSize: '13px', color: '#565959' }}>Latest additions to the ShopSphere collection</p>
              </div>
              <Link to="/catalog?sort=newest" style={{ fontSize: '14px', fontWeight: 600 }}>
                View all new arrivals
              </Link>
            </div>

            {loading ? (
              <div className="product-grid">
                {[...Array(4)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="product-grid">
                {newArrivals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
