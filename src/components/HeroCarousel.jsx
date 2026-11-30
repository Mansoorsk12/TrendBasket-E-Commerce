import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function HeroCarousel({ slides = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = slides.length;

  useEffect(() => {
    if (activeIndex >= slideCount && slideCount > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, slideCount]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, 4000);

    return () => {
      window.clearInterval(timer);
    };
  }, [slideCount, isPaused]);

  function handlePrev() {
    if (slideCount === 0) return;
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }

  function handleNext() {
    if (slideCount === 0) return;
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }

  if (slideCount === 0) {
    return <div className="hero-carousel-empty" />;
  }

  return (
    <div
      className="hero-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured Category Slider"
    >
      <div
        className="hero-carousel-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide) => (
          <div key={slide.slug || slide.name} className="hero-carousel-slide">
            <img
              src={slide.image}
              alt={slide.name}
              className="hero-carousel-img"
              referrerPolicy="no-referrer"
            />
            <div className="hero-carousel-overlay">
              <div className="hero-carousel-info">
                <span className="hero-carousel-kicker">
                  {slide.count ? `${slide.count} Products` : 'Featured Collection'}
                </span>
                <h2 className="hero-carousel-title">{slide.name}</h2>
              </div>
              <Link
                to={`/categories?category=${encodeURIComponent(slide.name)}`}
                className="btn btn-accent btn-sm"
              >
                Explore
              </Link>
            </div>
          </div>
        ))}
      </div>

      {slideCount > 1 && (
        <>
          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-prev"
            onClick={handlePrev}
            aria-label="Previous category slide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-next"
            onClick={handleNext}
            aria-label="Next category slide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <div className="hero-carousel-dots" role="tablist" aria-label="Category slides">
            {slides.map((slide, index) => (
              <button
                key={slide.slug || slide.name}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Show ${slide.name}`}
                onClick={() => setActiveIndex(index)}
                className={
                  index === activeIndex
                    ? 'hero-carousel-dot hero-carousel-dot-active'
                    : 'hero-carousel-dot'
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
