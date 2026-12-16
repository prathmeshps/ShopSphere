import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FiAlertCircle } from 'react-icons/fi';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Passwords must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      showToast(`Welcome to ShopSphere, ${user.name}!`, 'success');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create account. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '30px 16px 80px',
        backgroundColor: '#ffffff',
        minHeight: '80vh',
      }}
    >
      <Link to="/" style={{ textDecoration: 'none', marginBottom: '20px' }}>
        <div className="brand-title" style={{ fontSize: '30px', color: '#131921' }}>
          Shop<span style={{ color: '#febd69' }}>Sphere</span>
          <div className="brand-dot" />
        </div>
      </Link>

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
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '20px' }}>
          Create account
        </h1>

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
            id="register-error-banner"
          >
            <FiAlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">Your name</label>
            <input
              type="text"
              id="register-name"
              className="form-input"
              placeholder="First and last name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">Email</label>
            <input
              type="email"
              id="register-email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">Password</label>
            <input
              type="password"
              id="register-password"
              className="form-input"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span style={{ fontSize: '11px', color: '#565959' }}>
              Passwords must be at least 6 characters.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-confirm-password">Re-enter password</label>
            <input
              type="password"
              id="register-confirm-password"
              className="form-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
            style={{ marginTop: '12px', marginBottom: '16px' }}
            id="register-submit-btn"
          >
            {loading ? 'Creating Account...' : 'Continue'}
          </button>
        </form>

        <p style={{ fontSize: '12px', color: '#565959', lineHeight: 1.5, marginBottom: '20px' }}>
          By creating an account, you agree to ShopSphere's Conditions of Use and Privacy Notice.
        </p>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', marginBottom: '16px' }} />

        <div style={{ fontSize: '13px' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#007185', fontWeight: 600 }}>
            Sign in &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
