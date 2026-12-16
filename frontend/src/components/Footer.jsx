import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer-main">
      <div className="footer-back-to-top" onClick={scrollToTop} id="back-to-top-button">
        Back to top
      </div>

      <div className="footer-links-grid">
        <div className="footer-col">
          <h4>Get to Know Us</h4>
          <ul>
            <li><Link to="/about">About ShopSphere</Link></li>
            <li><Link to="/careers">Careers</Link></li>
            <li><Link to="/press">Press Releases</Link></li>
            <li><Link to="/science">ShopSphere Science</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Make Money with Us</h4>
          <ul>
            <li><Link to="/sell">Sell products on ShopSphere</Link></li>
            <li><Link to="/affiliates">Become an Affiliate</Link></li>
            <li><Link to="/advertise">Advertise Your Products</Link></li>
            <li><Link to="/self-publish">Self-Publish with Us</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>ShopSphere Payment Products</h4>
          <ul>
            <li><Link to="/credit-card">ShopSphere Rewards Card</Link></li>
            <li><Link to="/shop-with-points">Shop with Points</Link></li>
            <li><Link to="/reload">Reload Your Balance</Link></li>
            <li><Link to="/currency-converter">Currency Converter</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Let Us Help You</h4>
          <ul>
            <li><Link to="/orders">Your Account & Orders</Link></li>
            <li><Link to="/shipping-rates">Shipping Rates & Policies</Link></li>
            <li><Link to="/returns">Returns & Replacements</Link></li>
            <li><Link to="/help">Help Center & FAQs</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
          <div className="brand-title" style={{ fontSize: '18px' }}>
            Shop<span style={{ color: '#febd69' }}>Sphere</span>
          </div>
        </div>
        <p style={{ margin: '4px 0' }}>
          Conditions of Use &nbsp;|&nbsp; Privacy Notice &nbsp;|&nbsp; Consumer Health Data Privacy &nbsp;|&nbsp; Your Ads Privacy Choices
        </p>
        <p style={{ margin: '4px 0', color: '#888' }}>
          &copy; {new Date().getFullYear()} ShopSphere.com, Inc. or its affiliates. Built for pair-programming full-stack demonstration.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
