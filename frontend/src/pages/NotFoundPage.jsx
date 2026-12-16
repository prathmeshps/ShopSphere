import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="container" style={{ padding: '80px 16px', textAlign: 'center', maxWidth: '600px' }}>
      <div className="card" style={{ padding: '48px 24px' }}>
        <h1 style={{ fontSize: '72px', fontWeight: 900, color: '#f3a847', lineHeight: 1 }}>404</h1>
        <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '16px 0 8px' }}>Looking for something?</h2>
        <p style={{ color: '#565959', fontSize: '14px', marginBottom: '24px' }}>
          We're sorry. The Web address you entered is not a functioning page on our site.
        </p>
        <Link to="/" className="btn btn-primary btn-lg">
          Go to ShopSphere's Home Page
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
