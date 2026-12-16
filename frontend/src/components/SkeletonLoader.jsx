import React from 'react';

export const ProductCardSkeleton = () => (
  <div className="product-card" style={{ gap: 12 }}>
    <div className="skeleton" style={{ height: 180, width: '100%' }} />
    <div className="skeleton" style={{ height: 12, width: '40%' }} />
    <div className="skeleton" style={{ height: 16, width: '90%' }} />
    <div className="skeleton" style={{ height: 14, width: '50%' }} />
    <div className="skeleton" style={{ height: 24, width: '60%' }} />
    <div className="skeleton" style={{ height: 36, width: '100%', borderRadius: 999 }} />
  </div>
);

export const ProductDetailSkeleton = () => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, padding: 32 }}>
    <div className="skeleton" style={{ height: 450, borderRadius: 8 }} />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="skeleton" style={{ height: 28, width: '80%' }} />
      <div className="skeleton" style={{ height: 16, width: '30%' }} />
      <div className="skeleton" style={{ height: 40, width: '40%' }} />
      <div className="skeleton" style={{ height: 120, width: '100%' }} />
      <div className="skeleton" style={{ height: 48, width: '50%', borderRadius: 999 }} />
    </div>
  </div>
);
