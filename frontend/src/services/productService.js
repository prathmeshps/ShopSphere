import api from './api';

export const productService = {
  getProducts: async (params = {}) => {
    const res = await api.get('/products', { params });
    return res.data;
  },

  getProductById: async (id) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },

  getFeaturedProducts: async () => {
    const res = await api.get('/products/featured');
    return res.data;
  },

  getTopRatedProducts: async (limit = 8) => {
    const res = await api.get('/products/top-rated', { params: { limit } });
    return res.data;
  },

  getDeals: async (limit = 8) => {
    const res = await api.get('/products/deals', { params: { limit } });
    return res.data;
  },

  getNewArrivals: async (limit = 8) => {
    const res = await api.get('/products/new-arrivals', { params: { limit } });
    return res.data;
  },

  getRelatedProducts: async (categoryId, productId, limit = 4) => {
    const res = await api.get('/products/related', {
      params: { categoryId, productId, limit },
    });
    return res.data;
  },

  getProductReviews: async (productId) => {
    const res = await api.get(`/products/${productId}/reviews`);
    return res.data;
  },

  addReview: async (productId, reviewData) => {
    const res = await api.post(`/products/${productId}/reviews`, reviewData);
    return res.data;
  },

  updateReview: async (reviewId, reviewData) => {
    const res = await api.put(`/reviews/${reviewId}`, reviewData);
    return res.data;
  },

  deleteReview: async (reviewId) => {
    const res = await api.delete(`/reviews/${reviewId}`);
    return res.data;
  },
};

export const categoryService = {
  getAllCategories: async () => {
    const res = await api.get('/categories');
    return res.data;
  },

  getCategoryById: async (id) => {
    const res = await api.get(`/categories/${id}`);
    return res.data;
  },
};
