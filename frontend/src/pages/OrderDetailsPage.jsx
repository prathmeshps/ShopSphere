import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiMapPin,
  FiArrowLeft,
} from 'react-icons/fi';
import { orderService } from '../services/orderService';
import { useToast } from '../context/ToastContext';

const timelineSteps = [
  { key: 'PLACED', label: 'Order Placed' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const data = await orderService.getOrderById(id);
        setOrder(data);
      } catch (err) {
        console.error('Failed to load order details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const updated = await orderService.cancelOrder(order.id);
      setOrder(updated);
      showToast('Order cancelled successfully', 'info');
    } catch (err) {
      showToast('Failed to cancel order', 'error');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
        <p>Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
        <h2>Order not found</h2>
        <Link to="/orders" className="btn btn-primary" style={{ marginTop: '16px' }}>
          Back to Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === 'CANCELLED';
  const currentStepIndex = timelineSteps.findIndex((s) => s.key === order.orderStatus);

  return (
    <div className="container" style={{ padding: '24px 16px 60px', maxWidth: '1000px' }}>
      <Link
        to="/orders"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: '#007185',
          fontSize: '13px',
          fontWeight: 600,
          marginBottom: '20px',
        }}
      >
        <FiArrowLeft /> Back to Orders
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Order Details</h1>
        <div style={{ fontSize: '14px', color: '#565959' }}>
          Ordered on {new Date(order.createdAt).toLocaleDateString()} &nbsp;|&nbsp; Order # {order.orderNumber}
        </div>
      </div>

      {/* Progress Timeline Card */}
      <div className="card" style={{ padding: '28px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px' }}>
          Delivery Status
        </h3>

        {isCancelled ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#fdf3f5',
              padding: '16px',
              borderRadius: '8px',
              color: '#ba0933',
            }}
          >
            <FiXCircle size={28} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px' }}>Order Cancelled</div>
              <div style={{ fontSize: '13px' }}>
                This order was cancelled and inventory has been restored. Payment status: {order.paymentStatus}.
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
            {/* Connecting line */}
            <div
              style={{
                position: 'absolute',
                top: '18px',
                left: '20px',
                right: '20px',
                height: '4px',
                backgroundColor: '#e0e0e0',
                zIndex: 1,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '18px',
                left: '20px',
                width: `${Math.max(0, (currentStepIndex / (timelineSteps.length - 1)) * 100)}%`,
                height: '4px',
                backgroundColor: '#067d62',
                zIndex: 2,
                transition: 'width 0.3s ease',
              }}
            />

            {timelineSteps.map((step, idx) => {
              const isPastOrCurrent = currentStepIndex >= idx;
              return (
                <div
                  key={step.key}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                    zIndex: 3,
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: isPastOrCurrent ? '#067d62' : '#ffffff',
                      border: isPastOrCurrent ? 'none' : '3px solid #d5d9d9',
                      color: isPastOrCurrent ? '#ffffff' : '#888',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      marginBottom: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    {isPastOrCurrent ? <FiCheckCircle size={18} /> : idx + 1}
                  </div>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: isPastOrCurrent ? 700 : 500,
                      color: isPastOrCurrent ? '#0f1111' : '#767676',
                      textAlign: 'center',
                      maxWidth: '80px',
                    }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {order.cancellable && (
          <div style={{ marginTop: '24px', borderTop: '1px solid #eee', paddingTop: '16px', textAlign: 'right' }}>
            <button
              className="btn btn-secondary btn-sm"
              style={{ color: '#ba0933', borderColor: '#ba0933' }}
              onClick={handleCancelOrder}
              id="details-cancel-order-btn"
            >
              Cancel This Order
            </button>
          </div>
        )}
      </div>

      {/* Snapshot Information Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Shipping Address */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiMapPin color="#007185" /> Shipping Address Snapshot
          </h3>
          <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#333' }}>
            {order.shippingAddressSnapshot}
          </p>
        </div>

        {/* Payment Summary */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '8px' }}>Payment Information</h3>
          <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div>
              <span style={{ color: '#565959' }}>Payment Method: </span>
              <strong>{order.paymentMethod?.replace(/_/g, ' ')}</strong>
            </div>
            <div>
              <span style={{ color: '#565959' }}>Payment Status: </span>
              <strong style={{ color: order.paymentStatus === 'PAID' ? '#067d62' : '#ba0933' }}>
                {order.paymentStatus}
              </strong>
            </div>
            <div>
              <span style={{ color: '#565959' }}>Total Charged: </span>
              <strong>${Number(order.totalAmount).toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Items in this order */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
          Items Ordered ({order.items?.length || 0})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {order.items?.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                borderBottom: '1px solid #eee',
                paddingBottom: '14px',
              }}
            >
              <img
                src={item.productImageUrl}
                alt={item.productName}
                style={{
                  width: '80px',
                  height: '80px',
                  objectFit: 'contain',
                  borderRadius: '6px',
                  backgroundColor: '#fafafa',
                  padding: '6px',
                }}
              />
              <div style={{ flex: 1 }}>
                <Link
                  to={item.productId ? `/product/${item.productId}` : '#'}
                  style={{ fontSize: '15px', fontWeight: 600, color: '#007185', display: 'block', marginBottom: '4px' }}
                >
                  {item.productName}
                </Link>
                <div style={{ fontSize: '13px', color: '#565959' }}>
                  Quantity: {item.quantity} &nbsp;|&nbsp; Price: ${Number(item.unitPrice).toFixed(2)}
                </div>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 800 }}>
                ${Number(item.lineTotal).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
