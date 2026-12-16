import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPackage, FiAlertCircle, FiEye, FiXCircle } from 'react-icons/fi';
import { orderService } from '../services/orderService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const OrderHistoryPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await orderService.getUserOrders();
        setOrders(data);
      } catch (err) {
        console.error('Failed to load user orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? Stock will be restored.')) {
      return;
    }
    try {
      const updated = await orderService.cancelOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast('Order cancelled successfully', 'info');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cancel order';
      showToast(msg, 'error');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'DELIVERED':
        return { bg: '#e7f4f0', color: '#067d62', text: 'Delivered' };
      case 'CANCELLED':
        return { bg: '#fdf3f5', color: '#ba0933', text: 'Cancelled' };
      case 'SHIPPED':
      case 'OUT_FOR_DELIVERY':
        return { bg: '#e6f3f8', color: '#007185', text: status.replace(/_/g, ' ') };
      case 'CONFIRMED':
        return { bg: '#e8f0fe', color: '#1a73e8', text: 'Confirmed' };
      default:
        return { bg: '#fff8e7', color: '#b12704', text: 'Placed' };
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '60px 16px', maxWidth: '600px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '40px' }}>
          <h2>Please sign in to view your orders</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '24px 16px 60px' }}>
      <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '24px' }}>
        Your Orders
      </h1>

      {loading ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
          <p>Loading your orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <FiPackage size={48} color="#d5d9d9" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
            No orders placed yet
          </h2>
          <p style={{ color: '#565959', fontSize: '14px', marginBottom: '20px' }}>
            When you place orders, they will show up here so you can view tracking and details.
          </p>
          <Link to="/catalog" className="btn btn-primary" id="start-shopping-orders-btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map((order) => {
            const badge = getStatusBadgeClass(order.orderStatus);
            return (
              <div
                key={order.id}
                className="card"
                style={{ padding: '0', overflow: 'hidden' }}
                id={`order-card-${order.id}`}
              >
                {/* Order Top Bar Header */}
                <div
                  style={{
                    backgroundColor: '#f6f6f6',
                    padding: '14px 20px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    borderBottom: '1px solid #ddd',
                    fontSize: '12px',
                    color: '#565959',
                  }}
                >
                  <div style={{ display: 'flex', gap: '32px' }}>
                    <div>
                      <div>ORDER PLACED</div>
                      <div style={{ color: '#0f1111', fontWeight: 600 }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'}
                      </div>
                    </div>
                    <div>
                      <div>TOTAL</div>
                      <div style={{ color: '#0f1111', fontWeight: 600 }}>
                        ${Number(order.totalAmount).toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div>SHIP TO</div>
                      <div style={{ color: '#007185', fontWeight: 600 }}>
                        {order.userName || 'Customer'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div>ORDER # {order.orderNumber}</div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
                      <Link
                        to={`/orders/${order.id}`}
                        style={{ color: '#007185', fontWeight: 600, fontSize: '13px' }}
                      >
                        View order details
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Order Body */}
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          backgroundColor: badge.bg,
                          color: badge.color,
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontWeight: 700,
                          fontSize: '12px',
                          textTransform: 'uppercase',
                        }}
                      >
                        {badge.text}
                      </span>
                      <span style={{ fontSize: '13px', color: '#565959' }}>
                        Paid via {order.paymentMethod?.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {order.cancellable && (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#ba0933', borderColor: '#ba0933' }}
                        onClick={() => handleCancelOrder(order.id)}
                        id={`cancel-order-btn-${order.id}`}
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>

                  {/* Order Items */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {order.items?.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '16px',
                        }}
                      >
                        <img
                          src={item.productImageUrl}
                          alt={item.productName}
                          style={{
                            width: '70px',
                            height: '70px',
                            objectFit: 'contain',
                            backgroundColor: '#fafafa',
                            borderRadius: '4px',
                            padding: '4px',
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <Link
                            to={item.productId ? `/product/${item.productId}` : '#'}
                            style={{
                              fontSize: '15px',
                              fontWeight: 600,
                              color: '#007185',
                              display: 'inline-block',
                              marginBottom: '4px',
                            }}
                          >
                            {item.productName}
                          </Link>
                          <div style={{ fontSize: '13px', color: '#565959' }}>
                            Qty: {item.quantity} &nbsp;&bull;&nbsp; Price: ${Number(item.unitPrice).toFixed(2)}
                          </div>
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 700 }}>
                          ${Number(item.lineTotal).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
