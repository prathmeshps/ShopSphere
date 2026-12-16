import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const slides = [
  {
    id: 1,
    tag: 'LIMITED TIME EVENT',
    title: 'Grand Tech & Electronics Festival',
    description: 'Up to 25% off premium noise-cancelling headphones, flagship smartphones, and ultralight OLED laptops.',
    buttonText: 'Shop Electronics',
    link: '/catalog?categoryId=1',
    bgImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 2,
    tag: 'HOME REFRESH SALE',
    title: 'Transform Your Kitchen & Living Spaces',
    description: 'Artisan espresso makers, digital air fryers, and Damascus chef cutlery at unbeatable prices.',
    buttonText: 'Explore Home Deals',
    link: '/catalog?categoryId=5',
    bgImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 3,
    tag: 'SHOPPING MADE EASY',
    title: 'Everyday Essentials Delivered Fast',
    description: 'Enjoy free standard delivery on eligible orders over $35. Quality assured on every single package.',
    buttonText: 'Browse Catalog',
    link: '/catalog',
    bgImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&auto=format&fit=crop&q=80',
  },
];

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="hero-slider" aria-label="Featured promotions">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
          style={{ backgroundImage: `url(${slide.bgImage})` }}
        >
          <div className="hero-content">
            <div className="hero-tag">{slide.tag}</div>
            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-desc">{slide.description}</p>
            <Link to={slide.link} className="btn btn-primary btn-lg" id={`hero-cta-${slide.id}`}>
              {slide.buttonText}
            </Link>
          </div>
        </div>
      ))}

      {/* Gradient fade to page content */}
      <div className="hero-gradient-bottom" />

      {/* Arrows */}
      <button className="hero-btn-arrow hero-btn-left" onClick={handlePrev} aria-label="Previous slide">
        <FiChevronLeft />
      </button>
      <button className="hero-btn-arrow hero-btn-right" onClick={handleNext} aria-label="Next slide">
        <FiChevronRight />
      </button>
    </div>
  );
};

export default HeroBanner;
