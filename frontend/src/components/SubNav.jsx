import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';

const SubNav = () => {
  const location = useLocation();

  const links = [
    { label: "Today's Deals", to: "/catalog?sort=rating" },
    { label: 'Electronics', to: '/catalog?categoryId=1' },
    { label: 'Mobiles', to: '/catalog?categoryId=2' },
    { label: 'Computers', to: '/catalog?categoryId=3' },
    { label: 'Fashion', to: '/catalog?categoryId=4' },
    { label: 'Home & Kitchen', to: '/catalog?categoryId=5' },
    { label: 'Books', to: '/catalog?categoryId=6' },
    { label: 'Beauty', to: '/catalog?categoryId=7' },
    { label: 'Sports & Fitness', to: '/catalog?categoryId=8' },
  ];

  return (
    <nav className="subnav" aria-label="Department navigation">
      <Link to="/catalog" className="subnav-link" style={{ fontWeight: 700 }}>
        <FiMenu size={16} /> All
      </Link>
      {links.map((link) => (
        <Link
          key={link.label}
          to={link.to}
          className={`subnav-link ${location.search.includes(link.to.split('?')[1] || '---') ? 'active' : ''}`}
        >
          {link.label}
        </Link>
      ))}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '12px', color: '#febd69', fontWeight: 600 }}>
          Free Delivery on orders over $35
        </span>
      </div>
    </nav>
  );
};

export default SubNav;
