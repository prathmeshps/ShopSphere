import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FiMapPin,
  FiCreditCard,
  FiDollarSign,
  FiCheckCircle,
  FiShield,
  FiPlus,
  FiAlertCircle,
} from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { addressService } from '../services/addressService';
import { orderService } from '../services/orderService';

const CheckoutPage = () => {
  const { cart, fetchCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [useNewAddress, setUseNewAddress] = useState(false);

  // New Address state
  const [newAddress, setNewAddress] = useState({
    recipientName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: false,
  });

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('SIMULATED_CARD');
  const [simulatedCardNumber, setSimulatedCardNumber] = useState('4242 4242 4242 4242');
  const [simulatedExpiry, setSimulatedExpiry] = useState('12/28');
  const [simulatedCvv, setSimulatedCvv] = useState('123');

  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const list = await addressService.getUserAddresses();
        setAddresses(list);
        if (list.length > 0) {
          const defaultAddr = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(defaultAddr.id);
        } else {
          setUseNewAddress(true);
        }
      } catch (err) {
        console.error('Failed to load user addresses:', err);
      }
    };
    loadAddresses();
  }, []);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (useNewAddress) {
      if (
        !newAddress.recipientName.trim() ||
        !newAddress.phone.trim() ||
        !newAddress.addressLine.trim() ||
        !newAddress.city.trim() ||
        !newAddress.state.trim() ||
        !newAddress.postalCode.trim()
      ) {
        setErrorMsg('Please fill in all shipping address fields');
        return;
      }
    } else if (!selectedAddressId) {
      setErrorMsg('Please select or enter a delivery address');
      return;
    }

    try {
      setPlacingOrder(true);
      const checkoutPayload = {
        paymentMethod,
        simulatedPaymentDetails:
          paymentMethod === 'SIMULATED_CARD'
            ? `Card ending in ${simulatedCardNumber.slice(-4)}`
            : paymentMethod === 'SIMULATED_UPI'
            ? 'demo@upi'
            : 'Cash on Delivery',
      };

      if (useNewAddress) {
        checkoutPayload.newAddress = newAddress;
      } else {
        checkoutPayload.addressId = selectedAddressId;
      }

      const orderResult = await orderService.checkout(checkoutPayload);
      await fetchCart(); // refresh cart to empty
      showToast('Order placed successfully!', 'success');
      navigate(`/order-confirmation/${orderResult.orderNumber}`, { state: { order: orderResult } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to place order. Please review your cart and address.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!cart?.items || cart.items.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 16px', maxWidth: '600px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '40px' }}>
          <h2>Your cart is empty</h2>
          <p style={{ color: '#565959', margin: '12px 0 24px' }}>
            There are no items to checkout.
          </p>
          <Link to="/catalog" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '24px 16px 60px' }}>
      <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '24px' }}>
        Checkout ({cart.totalItems} items)
      </h1>

      {errorMsg && (
        <div
          style={{
            backgroundColor: '#fdf3f5',
            border: '1px solid #ba0933',
            color: '#ba0933',
            padding: '12px 16px',
            borderRadius: '6px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
          id="checkout-error-banner"
        >
          <FiAlertCircle size={20} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 360px',
          gap: '32px',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Checkout Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Step 1: Delivery Address */}
          <section className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span
                style={{
                  width: '24px',
                  height: '24px',
                  backgroundColor: '#131921',
                  color: '#fff',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 800,
                }}
              >
                1
              </span>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Choose a shipping address</h2>
            </div>

            {/* Saved Addresses list */}
            {addresses.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '12px 16px',
                      border: selectedAddressId === addr.id && !useNewAddress ? '2px solid #e77600' : '1px solid #d5d9d9',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: selectedAddressId === addr.id && !useNewAddress ? '#fffbf5' : '#ffffff',
                    }}
                  >
                    <input
                      type="radio"
                      name="shippingAddress"
                      checked={selectedAddressId === addr.id && !useNewAddress}
                      onChange={() => {
                        setSelectedAddressId(addr.id);
                        setUseNewAddress(false);
                      }}
                      style={{ marginTop: '4px' }}
                    />
                    <div style={{ fontSize: '13px', lineHeight: 1.4 }}>
                      <strong>{addr.recipientName}</strong> &mdash; {addr.addressLine}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                      <div style={{ color: '#565959', fontSize: '12px', marginTop: '2px' }}>
                        Phone: {addr.phone} {addr.default && <span style={{ color: '#067d62', fontWeight: 600 }}>(Default)</span>}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {/* Use New Address Toggle */}
            <div style={{ marginTop: '12px' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  color: '#007185',
                }}
              >
                <input
                  type="radio"
                  name="shippingAddress"
                  checked={useNewAddress}
                  onChange={() => setUseNewAddress(true)}
                  id="use-new-address-radio"
                />
                <FiPlus /> Add a new delivery address
              </label>

              {useNewAddress && (
                <div
                  style={{
                    marginTop: '16px',
                    padding: '16px',
                    backgroundColor: '#f9f9f9',
                    borderRadius: '8px',
                    border: '1px solid #ddd',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="John Doe"
                        value={newAddress.recipientName}
                        onChange={(e) => setNewAddress({ ...newAddress, recipientName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="(555) 000-0000"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Street Address *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="123 Shopping St, Suite 100"
                      value={newAddress.addressLine}
                      onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Seattle"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="WA"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Postal / Zip *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="98101"
                        value={newAddress.postalCode}
                        onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Step 2: Payment Method */}
          <section className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span
                style={{
                  width: '24px',
                  height: '24px',
                  backgroundColor: '#131921',
                  color: '#fff',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 800,
                }}
              >
                2
              </span>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Select payment method</h2>
            </div>

            {/* Disclaimer Alert */}
            <div
              style={{
                backgroundColor: '#fff8e7',
                border: '1px solid #f99b1d',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#855000',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <FiShield size={16} color="#e77600" />
              <span>
                <strong>Simulated Payment Environment:</strong> No actual charges or transactions will occur.
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Option 1: Simulated Card */}
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '14px 16px',
                  border: paymentMethod === 'SIMULATED_CARD' ? '2px solid #e77600' : '1px solid #d5d9d9',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: paymentMethod === 'SIMULATED_CARD' ? '#fffbf5' : '#ffffff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="SIMULATED_CARD"
                    checked={paymentMethod === 'SIMULATED_CARD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <FiCreditCard size={18} color="#007185" />
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>Credit or Debit Card (Simulated)</span>
                </div>

                {paymentMethod === 'SIMULATED_CARD' && (
                  <div style={{ marginTop: '14px', paddingLeft: '28px', display: 'flex', gap: '12px' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={simulatedCardNumber}
                      onChange={(e) => setSimulatedCardNumber(e.target.value)}
                      placeholder="Card Number"
                      style={{ maxWidth: '200px' }}
                    />
                    <input
                      type="text"
                      className="form-input"
                      value={simulatedExpiry}
                      onChange={(e) => setSimulatedExpiry(e.target.value)}
                      placeholder="MM/YY"
                      style={{ maxWidth: '90px' }}
                    />
                    <input
                      type="password"
                      className="form-input"
                      value={simulatedCvv}
                      onChange={(e) => setSimulatedCvv(e.target.value)}
                      placeholder="CVV"
                      style={{ maxWidth: '70px' }}
                    />
                  </div>
                )}
              </label>

              {/* Option 2: Cash on Delivery */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  border: paymentMethod === 'CASH_ON_DELIVERY' ? '2px solid #e77600' : '1px solid #d5d9d9',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: paymentMethod === 'CASH_ON_DELIVERY' ? '#fffbf5' : '#ffffff',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CASH_ON_DELIVERY"
                  checked={paymentMethod === 'CASH_ON_DELIVERY'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  id="payment-cod-radio"
                />
                <FiDollarSign size={18} color="#067d62" />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Cash on Delivery / Pay on Arrival</span>
              </label>
            </div>
          </section>

          {/* Step 3: Review Items */}
          <section className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span
                style={{
                  width: '24px',
                  height: '24px',
                  backgroundColor: '#131921',
                  color: '#fff',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 800,
                }}
              >
                3
              </span>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Review items & delivery</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    borderBottom: '1px solid #f0f0f0',
                    paddingBottom: '12px',
                  }}
                >
                  <img
                    src={item.productImageUrl}
                    alt={item.productName}
                    style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>{item.productName}</div>
                    <div style={{ fontSize: '12px', color: '#565959' }}>
                      Qty: {item.quantity} &nbsp;|&nbsp; ${Number(item.discountedPrice).toFixed(2)} each
                    </div>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>
                    ${Number(item.subtotal).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Order Summary Box */}
        <aside className="card" style={{ padding: '24px', position: 'sticky', top: '100px' }}>
          <button
            className="btn btn-primary btn-block btn-lg"
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            style={{ marginBottom: '16px' }}
            id="place-order-button"
          >
            {placingOrder ? 'Processing Order...' : 'Place your order'}
          </button>

          <p style={{ fontSize: '11px', color: '#565959', textAlign: 'center', marginBottom: '16px' }}>
            By placing your order, you agree to ShopSphere's privacy notice and conditions of use.
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid #eee', marginBottom: '16px' }} />

          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>Order Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Items ({cart.totalItems}):</span>
              <span>${Number(cart.subtotal).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Shipping & handling:</span>
              <span>
                {Number(cart.shippingCharge) === 0 ? (
                  <span style={{ color: '#067d62', fontWeight: 600 }}>FREE</span>
                ) : (
                  `$${Number(cart.shippingCharge).toFixed(2)}`
                )}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Estimated Tax:</span>
              <span>$0.00</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '8px 0' }} />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '18px',
                fontWeight: 800,
                color: '#ba0933',
              }}
            >
              <span>Order Total:</span>
              <span>${Number(cart.finalTotal).toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
