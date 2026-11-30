import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import { CATEGORIES } from '../data/products';
import {
  fetchAllProducts,
  fetchFeaturedCategories,
  fetchFeaturedProducts,
} from '../services/productService';

const QUICK_COLLECTIONS = [
  'All Featured',
  'Smartphones',
  'Laptops',
  'Furniture',
  'Fragrances',
  'Beauty',
];

export default function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [carouselSlides, setCarouselSlides] = useState(CATEGORIES);
  const [activeCollection, setActiveCollection] = useState('All Featured');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadStorefront() {
      setLoading(true);
      const [featuredCats, featured, products] = await Promise.all([
        fetchFeaturedCategories(),
        fetchFeaturedProducts(),
        fetchAllProducts(),
      ]);

      if (isMounted) {
        if (featuredCats.length > 0) {
          setCarouselSlides(featuredCats);
        }
        setFeaturedProducts(featured);
        setAllProducts(products);
        setLoading(false);
      }
    }

    loadStorefront();

    return () => {
      isMounted = false;
    };
  }, []);

  const collectionTabs = useMemo(() => {
    const tabs = [...QUICK_COLLECTIONS];
    const existingLower = new Set(tabs.map((name) => name.toLowerCase()));
    for (const product of allProducts) {
      if (product.source === 'custom' && product.category) {
        const lower = product.category.toLowerCase();
        if (!existingLower.has(lower)) {
          existingLower.add(lower);
          tabs.push(product.category);
        }
      }
    }
    return tabs;
  }, [allProducts]);

  const visibleProducts = useMemo(() => {
    if (activeCollection === 'All Featured') {
      return featuredProducts;
    }
    return allProducts
      .filter((product) => product.category.toLowerCase() === activeCollection.toLowerCase())
      .slice(0, 8);
  }, [activeCollection, featuredProducts, allProducts]);

  return (
    <div>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker">Curated Everyday Store</span>
            <h1 className="hero-title">Designed for daily life, delivered with clarity.</h1>
            <p className="hero-description">
              Shop verified electronics, modern apparel, home accents, and signature beauty
              collections—backed by transparent pricing and fast checkout.
            </p>
            <div className="hero-actions">
              <Link to="/categories" className="btn btn-primary">
                Shop Now
              </Link>
              <Link to="/categories?category=Smartphones" className="btn btn-outline">
                Explore Smartphones
              </Link>
            </div>
          </div>

          <div className="hero-media">
            <HeroCarousel slides={carouselSlides} />
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">
                Switch collections below or explore the full catalog.
              </p>
            </div>
            <Link to="/categories" className="section-link">
              Shop Full Catalog
            </Link>
          </div>

          <div className="home-collection-bar">
            <div className="home-collection-tabs" role="tablist" aria-label="Featured Collections">
              {collectionTabs.map((tabName) => (
                <button
                  key={tabName}
                  type="button"
                  role="tab"
                  aria-selected={activeCollection === tabName}
                  onClick={() => setActiveCollection(tabName)}
                  className={
                    activeCollection === tabName
                      ? 'home-collection-tab home-collection-tab-active'
                      : 'home-collection-tab'
                  }
                >
                  {tabName}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-state-card">
              <p>Loading featured products...</p>
            </div>
          ) : (
            <div key={activeCollection} className="product-grid">
              {visibleProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
