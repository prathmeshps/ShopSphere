import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { productService, categoryService } from '../services/productService';
import { FiFilter, FiX, FiCheck } from 'react-icons/fi';
import RatingStars from '../components/RatingStars';

const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filter states
  const categoryId = searchParams.get('categoryId') || '';
  const query = searchParams.get('query') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const inStockOnly = searchParams.get('inStockOnly') === 'true';
  const page = parseInt(searchParams.get('page') || '0', 10);
  const sortBy = searchParams.get('sortBy') || 'id';
  const sortDir = searchParams.get('sortDir') || 'desc';

  // Temporary local inputs for price
  const [priceMinInput, setPriceMinInput] = useState(minPrice);
  const [priceMaxInput, setPriceMaxInput] = useState(maxPrice);

  useEffect(() => {
    setPriceMinInput(minPrice);
    setPriceMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await categoryService.getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCats();
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productService.getProducts({
        categoryId: categoryId || undefined,
        query: query || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        minRating: minRating || undefined,
        inStockOnly: inStockOnly || undefined,
        page,
        size: 12,
        sortBy,
        sortDir,
      });
      setProducts(data.products || []);
      setTotalElements(data.totalElements || 0);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error('Failed to fetch catalog products:', error);
    } finally {
      setLoading(false);
    }
  }, [categoryId, query, minPrice, maxPrice, minRating, inStockOnly, page, sortBy, sortDir]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateParam = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value !== null && value !== undefined && value !== '') {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    nextParams.set('page', '0'); // reset page on filter change
    setSearchParams(nextParams);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (priceMinInput) nextParams.set('minPrice', priceMinInput);
    else nextParams.delete('minPrice');
    if (priceMaxInput) nextParams.set('maxPrice', priceMaxInput);
    else nextParams.delete('maxPrice');
    nextParams.set('page', '0');
    setSearchParams(nextParams);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setPriceMinInput('');
    setPriceMaxInput('');
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    const nextParams = new URLSearchParams(searchParams);
    if (val === 'price_asc') {
      nextParams.set('sortBy', 'price');
      nextParams.set('sortDir', 'asc');
    } else if (val === 'price_desc') {
      nextParams.set('sortBy', 'price');
      nextParams.set('sortDir', 'desc');
    } else if (val === 'rating') {
      nextParams.set('sortBy', 'rating');
      nextParams.set('sortDir', 'desc');
    } else if (val === 'newest') {
      nextParams.set('sortBy', 'newest');
      nextParams.set('sortDir', 'desc');
    } else {
      nextParams.set('sortBy', 'id');
      nextParams.set('sortDir', 'desc');
    }
    setSearchParams(nextParams);
  };

  const selectedCategoryObj = categories.find((c) => String(c.id) === String(categoryId));

  return (
    <div className="container" style={{ padding: '24px 16px 48px' }}>
      {/* Top Banner & Results Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '20px',
          padding: '12px 16px',
          background: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}
      >
        <div>
          <span style={{ fontSize: '14px', color: '#565959' }}>
            Showing{' '}
            <strong style={{ color: '#0f1111' }}>
              {totalElements > 0 ? `${page * 12 + 1}-${Math.min((page + 1) * 12, totalElements)}` : 0}
            </strong>{' '}
            of <strong>{totalElements}</strong> results
            {query && <span> for "<span style={{ color: '#c45500' }}>{query}</span>"</span>}
            {selectedCategoryObj && (
              <span> in <strong>{selectedCategoryObj.name}</strong></span>
            )}
          </span>
        </div>

        {/* Sort Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="catalog-sort" style={{ fontSize: '13px', fontWeight: 600 }}>
            Sort by:
          </label>
          <select
            id="catalog-sort"
            className="form-select"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '13px' }}
            value={
              sortBy === 'price' && sortDir === 'asc'
                ? 'price_asc'
                : sortBy === 'price' && sortDir === 'desc'
                ? 'price_desc'
                : sortBy === 'rating'
                ? 'rating'
                : sortBy === 'newest'
                ? 'newest'
                : 'featured'
            }
            onChange={handleSortChange}
          >
            <option value="featured">Featured / Default</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Avg. Customer Review</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '24px' }}>
        {/* Left Filter Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card" style={{ padding: '16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
                borderBottom: '1px solid #eee',
                paddingBottom: '8px',
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiFilter size={15} /> Filters
              </h3>
              {(categoryId || minPrice || maxPrice || minRating || inStockOnly || query) && (
                <button
                  onClick={clearAllFilters}
                  style={{ fontSize: '12px', color: '#007185', fontWeight: 600 }}
                  id="clear-filters-btn"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Department / Category Filter */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>Department</h4>
              <ul style={{ listStyle: 'none', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>
                  <button
                    onClick={() => updateParam('categoryId', '')}
                    style={{
                      color: !categoryId ? '#c45500' : '#0f1111',
                      fontWeight: !categoryId ? 700 : 400,
                    }}
                  >
                    All Departments
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => updateParam('categoryId', cat.id)}
                      style={{
                        color: String(categoryId) === String(cat.id) ? '#c45500' : '#0f1111',
                        fontWeight: String(categoryId) === String(cat.id) ? 700 : 400,
                        textAlign: 'left',
                      }}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Rating Filter */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>Customer Reviews</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[4, 3, 2].map((stars) => (
                  <li key={stars}>
                    <button
                      onClick={() => updateParam('minRating', minRating === String(stars) ? '' : stars)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        color: minRating === String(stars) ? '#c45500' : '#0f1111',
                        fontWeight: minRating === String(stars) ? 700 : 400,
                      }}
                    >
                      <RatingStars rating={stars} showCount={false} size={13} />
                      <span>& Up</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Filter */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>Price</h4>
              <form onSubmit={handlePriceApply} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="number"
                  placeholder="$ Min"
                  className="form-input"
                  style={{ padding: '6px 8px', fontSize: '12px' }}
                  value={priceMinInput}
                  onChange={(e) => setPriceMinInput(e.target.value)}
                  min="0"
                  step="1"
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="$ Max"
                  className="form-input"
                  style={{ padding: '6px 8px', fontSize: '12px' }}
                  value={priceMaxInput}
                  onChange={(e) => setPriceMaxInput(e.target.value)}
                  min="0"
                  step="1"
                />
                <button
                  type="submit"
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                  id="apply-price-btn"
                >
                  Go
                </button>
              </form>
            </div>

            {/* Availability / In Stock */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>Availability</h4>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => updateParam('inStockOnly', e.target.checked ? 'true' : '')}
                  id="in-stock-only-checkbox"
                />
                Include Out of Stock
              </label>
            </div>
          </div>
        </aside>

        {/* Right Product Grid & Pagination */}
        <main>
          {loading ? (
            <div className="product-grid" style={{ marginTop: 0 }}>
              {[...Array(6)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div
              className="card"
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
                No products found matching your search criteria
              </h3>
              <p style={{ color: '#565959', fontSize: '14px', marginBottom: '20px' }}>
                Try adjusting your department filter, keywords, or price range.
              </p>
              <button onClick={clearAllFilters} className="btn btn-primary">
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="product-grid" style={{ marginTop: 0 }}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    marginTop: '36px',
                  }}
                  id="catalog-pagination"
                >
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page === 0}
                    onClick={() => updateParam('page', page - 1)}
                    id="prev-page-btn"
                  >
                    &larr; Previous
                  </button>
                  {[...Array(totalPages)].map((_, idx) => (
                    <button
                      key={idx}
                      className={`btn btn-sm ${page === idx ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => updateParam('page', idx)}
                      style={{ minWidth: '36px' }}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => updateParam('page', page + 1)}
                    id="next-page-btn"
                  >
                    Next &rarr;
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default CatalogPage;
