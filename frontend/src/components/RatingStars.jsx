import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RatingStars = ({ rating = 0, count, showCount = true, size = 14 }) => {
  const stars = [];
  const validRating = Math.max(0, Math.min(5, Number(rating) || 0));

  for (let i = 1; i <= 5; i++) {
    if (validRating >= i) {
      stars.push(<FaStar key={i} size={size} color="#ffa41c" />);
    } else if (validRating >= i - 0.5) {
      stars.push(<FaStarHalfAlt key={i} size={size} color="#ffa41c" />);
    } else {
      stars.push(<FaRegStar key={i} size={size} color="#ffa41c" />);
    }
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      <div style={{ display: 'inline-flex', gap: '2px' }}>{stars}</div>
      {showCount && count !== undefined && (
        <span style={{ fontSize: '13px', color: '#007185', fontWeight: 500 }}>
          ({count.toLocaleString()})
        </span>
      )}
    </div>
  );
};

export default RatingStars;
