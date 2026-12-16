import React, { useState, useEffect } from 'react';
import {
  FiBox,
  FiShoppingBag,
  FiUsers,
  FiDollarSign,
  FiAlertTriangle,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiLayers,
} from 'react-icons/fi';
import { adminService } from '../services/orderService';
import { productService, categoryService } from '../services/productService';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const AdminDashboardPage = () => {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('products');
  const [dashboardStats, setDashboardStats] = useState(null);

  // Products state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Users state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Product Modal (Create/Edit)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    discountPercentage: '0',
    stockQuantity: '10',
    imageUrl: '',
    brand: '',
    categoryId: '',
    featured: false,
  });

  // Category Modal
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (!isAdmin) return;
    loadStats();
    loadCategories();
  }, [isAdmin]);

  useEffect(() => {
    if (activeTab === 'products') loadProducts();
    if (activeTab === 'categories') loadCategories();
    if (activeTab === 'orders') loadOrders();
    if (activeTab === 'users') loadUsers();
  }, [activeTab, orderStatusFilter]);

  const loadStats = async () => {
    try {
      const stats = await adminService.getDashboard();
      setDashboardStats(stats);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    }
  };

  const loadCategories = async () => {
    try {
      const list = await categoryService.getAllCategories();
      setCategories(list);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await productService.getProducts({ size: 100 });
      setProducts(res.products || []);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await adminService.getOrders(orderStatusFilter);
      setOrders(res.content || []);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await adminService.getUsers(0, 50);
      setUsers(res.content || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Product CRUD Handlers
  const openProductModal = (prod = null) => {
    if (prod) {
      setEditingProductId(prod.id);
      setProductForm({
        name: prod.name,
        description: prod.description || '',
        price: prod.price,
        discountPercentage: prod.discountPercentage || 0,
        stockQuantity: prod.stockQuantity,
        imageUrl: prod.imageUrl || '',
        brand: prod.brand || '',
        categoryId: prod.categoryId || (categories[0]?.id || ''),
        featured: prod.featured || false,
      });
    } else {
      setEditingProductId(null);
      setProductForm({
        name: '',
        description: '',
        price: '',
        discountPercentage: '0',
        stockQuantity: '20',
        imageUrl: '',
        brand: '',
        categoryId: categories[0]?.id || '',
        featured: false,
      });
    }
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: productForm.name.trim(),
        description: productForm.description,
        price: parseFloat(productForm.price),
        discountPercentage: parseFloat(productForm.discountPercentage || 0),
        stockQuantity: parseInt(productForm.stockQuantity, 10),
        imageUrl: productForm.imageUrl.trim(),
        brand: productForm.brand.trim(),
        categoryId: parseInt(productForm.categoryId, 10),
        featured: productForm.featured,
      };

      if (editingProductId) {
        await adminService.updateProduct(editingProductId, payload);
        showToast('Product updated successfully', 'success');
      } else {
        await adminService.createProduct(payload);
        showToast('Product created successfully', 'success');
      }
      setProductModalOpen(false);
      loadProducts();
      loadStats();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save product';
      showToast(msg, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminService.deleteProduct(id);
      showToast('Product deleted', 'info');
      loadProducts();
      loadStats();
    } catch (err) {
      showToast('Failed to delete product', 'error');
    }
  };

  const handleQuickStockUpdate = async (id, currentStock) => {
    const input = window.prompt('Update stock quantity:', currentStock);
    if (input === null) return;
    const qty = parseInt(input, 10);
    if (isNaN(qty) || qty < 0) {
      showToast('Please enter a valid non-negative number', 'error');
      return;
    }
    try {
      await adminService.updateStock(id, qty);
      showToast('Stock updated', 'success');
      loadProducts();
      loadStats();
    } catch (err) {
      showToast('Failed to update stock', 'error');
    }
  };

  // Category CRUD Handlers
  const openCategoryModal = (cat = null) => {
    if (cat) {
      setEditingCategoryId(cat.id);
      setCategoryForm({
        name: cat.name,
        description: cat.description || '',
        imageUrl: cat.imageUrl || '',
      });
    } else {
      setEditingCategoryId(null);
      setCategoryForm({
        name: '',
        description: '',
        imageUrl: '',
      });
    }
    setCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategoryId) {
        await adminService.updateCategory(editingCategoryId, categoryForm);
        showToast('Category updated', 'success');
      } else {
        await adminService.createCategory(categoryForm);
        showToast('Category created', 'success');
      }
      setCategoryModalOpen(false);
      loadCategories();
      loadStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save category', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await adminService.deleteCategory(id);
      showToast('Category deleted', 'info');
      loadCategories();
      loadStats();
    } catch (err) {
      showToast('Failed to delete category', 'error');
    }
  };

  // Order Status Handler
  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, newStatus);
      showToast(`Order status updated to ${newStatus}`, 'success');
      loadOrders();
      loadStats();
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid status transition';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '24px 16px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800 }}>Admin Dashboard</h1>
          <p style={{ color: '#565959', fontSize: '13px' }}>
            ShopSphere Store Administration, Inventory & Order Management
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-primary btn-sm" onClick={() => openProductModal()} id="admin-add-product-btn">
            <FiPlus /> Add Product
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => openCategoryModal()} id="admin-add-category-btn">
            <FiPlus /> Add Category
          </button>
        </div>
      </div>

      {/* Metrics Summary Cards */}
      {dashboardStats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '32px',
          }}
          id="admin-metrics-grid"
        >
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#007185', marginBottom: '8px' }}>
              <FiDollarSign size={20} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Total Revenue</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>
              ${Number(dashboardStats.totalRevenue).toFixed(2)}
            </div>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#067d62', marginBottom: '8px' }}>
              <FiShoppingBag size={20} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Total Orders</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>
              {dashboardStats.totalOrders}
            </div>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#1a73e8', marginBottom: '8px' }}>
              <FiBox size={20} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Total Products</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>
              {dashboardStats.totalProducts}
            </div>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#855000', marginBottom: '8px' }}>
              <FiUsers size={20} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Registered Users</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>
              {dashboardStats.totalUsers}
            </div>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ba0933', marginBottom: '8px' }}>
              <FiAlertTriangle size={20} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Low Stock Alert</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#ba0933' }}>
              {dashboardStats.lowStockProducts}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #ddd', marginBottom: '24px' }}>
        {[
          { key: 'products', label: 'Products Inventory', icon: <FiBox /> },
          { key: 'categories', label: 'Categories', icon: <FiLayers /> },
          { key: 'orders', label: 'Customer Orders', icon: <FiShoppingBag /> },
          { key: 'users', label: 'Registered Users', icon: <FiUsers /> },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '12px 20px',
              fontWeight: 700,
              fontSize: '14px',
              color: activeTab === tab.key ? '#e77600' : '#565959',
              borderBottom: activeTab === tab.key ? '3px solid #e77600' : 'none',
              marginBottom: '-2px',
              background: 'none',
            }}
            id={`tab-${tab.key}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Products */}
      {activeTab === 'products' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left', color: '#565959' }}>
                  <th style={{ padding: '10px' }}>Item</th>
                  <th style={{ padding: '10px' }}>Category</th>
                  <th style={{ padding: '10px' }}>Price</th>
                  <th style={{ padding: '10px' }}>Discount</th>
                  <th style={{ padding: '10px' }}>Stock</th>
                  <th style={{ padding: '10px' }}>Rating</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '12px 10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={p.imageUrl}
                        alt=""
                        style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '4px' }}
                      />
                      <div>
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: '11px', color: '#888' }}>{p.brand}</div>
                      </div>
                    </td>
                    <td style={{ padding: '10px' }}>{p.categoryName}</td>
                    <td style={{ padding: '10px', fontWeight: 600 }}>${Number(p.price).toFixed(2)}</td>
                    <td style={{ padding: '10px' }}>
                      {p.discountPercentage > 0 ? (
                        <span style={{ color: '#cc0c39', fontWeight: 600 }}>{p.discountPercentage}% OFF</span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td style={{ padding: '10px' }}>
                      <button
                        onClick={() => handleQuickStockUpdate(p.id, p.stockQuantity)}
                        style={{
                          color: p.stockQuantity <= 5 ? '#ba0933' : '#067d62',
                          fontWeight: 700,
                          textDecoration: 'underline',
                          cursor: 'pointer',
                        }}
                        title="Click to edit stock"
                      >
                        {p.stockQuantity} in stock
                      </button>
                    </td>
                    <td style={{ padding: '10px' }}>
                      ★ {p.rating} ({p.numReviews})
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openProductModal(p)}
                          title="Edit Product"
                        >
                          <FiEdit size={13} />
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ color: '#ba0933' }}
                          onClick={() => handleDeleteProduct(p.id)}
                          title="Delete Product"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Categories */}
      {activeTab === 'categories' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {categories.map((cat) => (
              <div
                key={cat.id}
                style={{
                  border: '1px solid #e7e7e7',
                  borderRadius: '8px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{cat.name}</h3>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openCategoryModal(cat)}
                      style={{ padding: '4px 8px' }}
                    >
                      <FiEdit size={12} />
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteCategory(cat.id)}
                      style={{ padding: '4px 8px', color: '#ba0933' }}
                    >
                      <FiTrash2 size={12} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: '#565959', flex: 1 }}>{cat.description}</p>
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt=""
                    style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Orders */}
      {activeTab === 'orders' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600 }}>Filter by Status:</label>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '6px 12px' }}
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="PLACED">PLACED</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((ord) => (
              <div
                key={ord.id}
                style={{
                  border: '1px solid #e7e7e7',
                  borderRadius: '8px',
                  padding: '16px',
                  backgroundColor: '#ffffff',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    borderBottom: '1px solid #eee',
                    paddingBottom: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <strong>Order #{ord.orderNumber}</strong> &nbsp;|&nbsp;{' '}
                    <span style={{ color: '#565959', fontSize: '13px' }}>
                      {ord.userName} ({ord.userEmail})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800 }}>
                      ${Number(ord.totalAmount).toFixed(2)}
                    </span>
                    {/* Status updater dropdown */}
                    <select
                      className="form-select"
                      style={{ width: 'auto', padding: '4px 8px', fontSize: '12px', fontWeight: 700 }}
                      value={ord.orderStatus}
                      onChange={(e) => handleOrderStatusUpdate(ord.id, e.target.value)}
                    >
                      <option value="PLACED">PLACED</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                </div>

                <div style={{ fontSize: '13px', color: '#565959', marginBottom: '8px' }}>
                  <strong>Shipping Address:</strong> {ord.shippingAddressSnapshot}
                </div>

                <div style={{ fontSize: '13px', color: '#333' }}>
                  <strong>Items:</strong>{' '}
                  {ord.items?.map((it) => `${it.productName} (x${it.quantity})`).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Users */}
      {activeTab === 'users' && (
        <div className="card" style={{ padding: '20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left', color: '#565959' }}>
                <th style={{ padding: '10px' }}>User ID</th>
                <th style={{ padding: '10px' }}>Name</th>
                <th style={{ padding: '10px' }}>Email</th>
                <th style={{ padding: '10px' }}>Role</th>
                <th style={{ padding: '10px' }}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '10px' }}>#{u.id}</td>
                  <td style={{ padding: '10px', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '10px' }}>{u.email}</td>
                  <td style={{ padding: '10px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: u.role === 'ROLE_ADMIN' ? '#ffeded' : '#e7f4f0',
                        color: u.role === 'ROLE_ADMIN' ? '#ba0933' : '#067d62',
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '10px', color: '#767676' }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Create/Edit Modal */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProductId ? 'Edit Product' : 'Add New Product'}
        maxWidth="650px"
      >
        <form onSubmit={handleProductSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              className="form-input"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Department / Category *</label>
              <select
                className="form-select"
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Brand</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. AuraWave, Apex, Sony"
                value={productForm.brand}
                onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="form-input"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Discount %</label>
              <input
                type="number"
                step="1"
                min="0"
                max="90"
                className="form-input"
                value={productForm.discountPercentage}
                onChange={(e) => setProductForm({ ...productForm, discountPercentage: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Stock Quantity *</label>
              <input
                type="number"
                step="1"
                min="0"
                className="form-input"
                value={productForm.stockQuantity}
                onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Image URL *</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://images.unsplash.com/..."
              value={productForm.imageUrl}
              onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description & Specifications</label>
            <textarea
              rows="4"
              className="form-textarea"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
              <input
                type="checkbox"
                checked={productForm.featured}
                onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
              />
              Feature this product on the Home Page
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setProductModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" id="save-product-btn">
              {editingProductId ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Category Create/Edit Modal */}
      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title={editingCategoryId ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleCategorySubmit}>
          <div className="form-group">
            <label className="form-label">Category Name *</label>
            <input
              type="text"
              className="form-input"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows="3"
              className="form-textarea"
              value={categoryForm.description}
              onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Image URL</label>
            <input
              type="url"
              className="form-input"
              value={categoryForm.imageUrl}
              onChange={(e) => setCategoryForm({ ...categoryForm, imageUrl: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCategoryModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingCategoryId ? 'Update Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
