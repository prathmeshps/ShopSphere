import api from './api';

export const orderService = {
  checkout: async (checkoutData) => {
    const res = await api.post('/orders/checkout', checkoutData);
    return res.data;
  },

  getUserOrders: async () => {
    const res = await api.get('/orders');
    return res.data;
  },

  getOrderById: async (id) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  cancelOrder: async (id) => {
    const res = await api.post(`/orders/${id}/cancel`);
    return res.data;
  },
};

export const adminService = {
  getDashboard: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  getUsers: async (page = 0, size = 20) => {
    const res = await api.get('/admin/users', { params: { page, size } });
    return res.data;
  },

  createProduct: async (productData) => {
    const res = await api.post('/admin/products', productData);
    return res.data;
  },

  updateProduct: async (id, productData) => {
    const res = await api.put(`/admin/products/${id}`, productData);
    return res.data;
  },

  updateStock: async (id, stockQuantity) => {
    const res = await api.patch(`/admin/products/${id}/stock`, null, {
      params: { stockQuantity },
    });
    return res.data;
  },

  deleteProduct: async (id) => {
    const res = await api.delete(`/admin/products/${id}`);
    return res.data;
  },

  createCategory: async (categoryData) => {
    const res = await api.post('/admin/categories', categoryData);
    return res.data;
  },

  updateCategory: async (id, categoryData) => {
    const res = await api.put(`/admin/categories/${id}`, categoryData);
    return res.data;
  },

  deleteCategory: async (id) => {
    const res = await api.delete(`/admin/categories/${id}`);
    return res.data;
  },

  getOrders: async (status, page = 0, size = 20) => {
    const res = await api.get('/admin/orders', {
      params: { status: status || undefined, page, size },
    });
    return res.data;
  },

  updateOrderStatus: async (id, status) => {
    const res = await api.patch(`/admin/orders/${id}/status`, { status });
    return res.data;
  },
};
