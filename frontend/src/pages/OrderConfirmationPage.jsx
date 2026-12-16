import React from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { FiCheckCircle, FiPackage, FiArrowRight } from 'react-icons/fi';

const OrderConfirmationPage = () => {
  const { orderNumber } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="container" style={{ padding: '40px 16px 80px', maxWidth: '800px' }}>
      <div className="card" style={{ padding: '36px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', backgroundColor: '#e7f4f0', marginBottom: '16px' }}>
          <FiCheckCircle size={54} color="#067d62" />
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '8px' }}>
          Thank you, your order has been placed!
        </h1>
        <p style={{ color: '#565959', fontSize: '15px', marginBottom: '24px' }}>
          We've sent a confirmation to your registered email address.
        </p>

        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px solid #e7e7e7',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'left',
            marginBottom: '32px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', color: '#565959' }}>Order Number:</span>
            <strong style={{ fontSize: '15px', color: '#007185' }} id="confirmed-order-number">
              {orderNumber}
            </strong>
          </div>

          {order && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', color: '#565959' }}>Total Amount:</span>
                <strong style={{ fontSize: '16px' }}>${Number(order.totalAmount).toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', color: '#565959' }}>Payment Method:</span>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>{order.paymentMethod?.replace('_', ' ')}</span>
              </div>
              <div style={{ marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '12px' }}>
                <span style={{ fontSize: '13px', color: '#565959', display: 'block', marginBottom: '4px' }}>
                  Shipping Address:
                </span>
                <p style={{ fontSize: '13px', color: '#333' }}>{order.shippingAddressSnapshot}</p>
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn btn-primary btn-lg" id="view-orders-after-checkout">
            <FiPackage /> View Your Orders
          </Link>
          <Link to="/catalog" className="btn btn-secondary btn-lg">
            Continue Shopping <FiArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
