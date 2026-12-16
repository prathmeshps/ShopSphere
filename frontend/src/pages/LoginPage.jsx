import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FiAlertCircle, FiUserCheck, FiShield } from 'react-icons/fi';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password');
      return;
    }

    try {
      setLoading(true);
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = () => {
    setEmail('user@shopsphere.com');
    setPassword('UserPassword123!');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@shopsphere.com');
    setPassword('AdminPassword123!');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '40px 16px 80px',
        backgroundColor: '#ffffff',
        minHeight: '80vh',
      }}
    >
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', marginBottom: '24px' }}>
        <div className="brand-title" style={{ fontSize: '30px', color: '#131921' }}>
          Shop<span style={{ color: '#febd69' }}>Sphere</span>
          <div className="brand-dot" />
        </div>
      </Link>

      {/* Login Box */}
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '380px',
          padding: '28px',
          border: '1px solid #d5d9d9',
          boxShadow: 'none',
        }}
      >
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '20px' }}>Sign in</h1>

        {errorMsg && (
          <div
            style={{
              backgroundColor: '#fdf3f5',
              border: '1px solid #ba0933',
              color: '#ba0933',
              padding: '10px 14px',
              borderRadius: '4px',
              fontSize: '13px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
            id="login-error-banner"
          >
            <FiAlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email or mobile phone number</label>
            <input
              type="email"
              id="login-email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="login-password">Password</label>
            </div>
            <input
              type="password"
              id="login-password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
            style={{ marginTop: '8px', marginBottom: '16px' }}
            id="login-submit-btn"
          >
            {loading ? 'Signing In...' : 'Sign in'}
          </button>
        </form>

        <p style={{ fontSize: '12px', color: '#565959', lineHeight: 1.5, marginBottom: '20px' }}>
          By continuing, you agree to ShopSphere's Conditions of Use and Privacy Notice.
        </p>

        {/* 1-Click Demo Accounts */}
        <div
          style={{
            backgroundColor: '#f7fafa',
            border: '1px solid #d5d9d9',
            borderRadius: '6px',
            padding: '12px',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#333', marginBottom: '8px' }}>
            ⚡ Instant Demo Login
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: '11px', display: 'flex', alignItems: 'center', gap: 4 }}
              onClick={fillDemoUser}
              id="fill-demo-user-btn"
            >
              <FiUserCheck /> Demo User
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: '11px', display: 'flex', alignItems: 'center', gap: 4 }}
              onClick={fillDemoAdmin}
              id="fill-demo-admin-btn"
            >
              <FiShield /> Demo Admin
            </button>
          </div>
        </div>
      </div>

      {/* New customer divider */}
      <div style={{ width: '100%', maxWidth: '380px', marginTop: '24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#767676', fontSize: '12px', marginBottom: '16px' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e7e7e7' }} />
          <span>New to ShopSphere?</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e7e7e7' }} />
        </div>
        <Link to="/register" className="btn btn-secondary btn-block" id="create-account-btn">
          Create your ShopSphere account
        </Link>
      </div>
    </div>
  );
};

export default LoginPage;
