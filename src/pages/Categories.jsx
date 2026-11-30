import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import {
  fetchAllProducts,
  fetchApiCategories,
  fetchFeaturedCategories,
} from '../services/productService';

const PAGE_SIZE = 20;

export default function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isInWishlist } = useWishlist();

  const selectedCategory = searchParams.get('category') || 'All';
  const urlQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [priceRange, setPriceRange] = useState('all');
  const [minRating, setMinRating] = useState('all');
  const [otherFilter, setOtherFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const [allProducts, setAllProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [featuredCategories, setFeaturedCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    let isMounted = true;

    async function loadCatalog() {
      setLoading(true);
      const [products, apiCategories, topCategories] = await Promise.all([
        fetchAllProducts(),
        fetchApiCategories(),
        fetchFeaturedCategories(),
      ]);

      if (isMounted) {
        setAllProducts(products);
        setAllCategories(apiCategories);
        setFeaturedCategories(topCategories);
        setLoading(false);
      }
    }

    loadCatalog();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, searchQuery, priceRange, minRating, otherFilter, sortBy]);

  function handleSelectCategory(categoryName) {
    if (!categoryName || categoryName === 'All') {
      if (searchQuery.trim()) {
        setSearchParams({ q: searchQuery.trim() });
      } else {
        setSearchParams({});
      }
    } else if (searchQuery.trim()) {
      setSearchParams({ category: categoryName, q: searchQuery.trim() });
    } else {
      setSearchParams({ category: categoryName });
    }
  }

  function handleClearFilters() {
    setSearchQuery('');
    setPriceRange('all');
    setMinRating('all');
    setOtherFilter('all');
    setSortBy('featured');
    setSearchParams({});
  }

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    Boolean(searchQuery.trim()) ||
    priceRange !== 'all' ||
    minRating !== 'all' ||
    otherFilter !== 'all' ||
    sortBy !== 'featured';

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        product.category.toLowerCase() === selectedCategory.toLowerCase() ||
        product.categorySlug === selectedCategory.toLowerCase();

      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.brand && product.brand.toLowerCase().includes(query));

      const price = Number(product.price) || 0;
      let matchesPrice = true;
      if (priceRange === 'under-2000') {
        matchesPrice = price < 2000;
      } else if (priceRange === '2000-10000') {
        matchesPrice = price >= 2000 && price <= 10000;
      } else if (priceRange === '10000-50000') {
        matchesPrice = price > 10000 && price <= 50000;
      } else if (priceRange === 'over-50000') {
        matchesPrice = price > 50000;
      }

      const rating = Number(product.rating) || 0;
      const matchesRating = minRating === 'all' || rating >= Number(minRating);

      const stock = typeof product.stock === 'number' ? product.stock : 0;
      let matchesOther = true;
      if (otherFilter === 'in-stock') {
        matchesOther = stock > 0;
      } else if (otherFilter === 'low-stock') {
        matchesOther = stock > 0 && stock <= 10;
      } else if (otherFilter === 'top-rated') {
        matchesOther = rating >= 4.5 && stock > 0;
      } else if (otherFilter === 'wishlist') {
        matchesOther = isInWishlist(product.id);
      }

      return matchesCategory && matchesQuery && matchesPrice && matchesRating && matchesOther;
    });

    if (sortBy === 'price-asc') {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating-desc') {
      return [...matched].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'name-asc') {
      return [...matched].sort((a, b) => a.name.localeCompare(b.name));
    }

    return matched;
  }, [
    allProducts,
    selectedCategory,
    searchQuery,
    priceRange,
    minRating,
    otherFilter,
    sortBy,
    isInWishlist,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Shop by Category</h1>
          <p className="page-subtitle">
            Explore {allCategories.length > 0 ? allCategories.length : 'all'} live product
            collections and {allProducts.length > 0 ? allProducts.length : ''} catalog items.
          </p>
        </div>

        <div className="filter-toolbar filter-toolbar-stacked">
          <div className="filter-top-row">
            <div className="filter-tabs" role="tablist" aria-label="Quick category filter">
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className={
                  selectedCategory === 'All' ? 'filter-tab filter-tab-active' : 'filter-tab'
                }
              >
                All Products
              </button>

              {featuredCategories.map((category) => (
                <button
                  key={category.slug || category.name}
                  type="button"
                  onClick={() => handleSelectCategory(category.name)}
                  className={
                    selectedCategory.toLowerCase() === category.name.toLowerCase()
                      ? 'filter-tab filter-tab-active'
                      : 'filter-tab'
                  }
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="search-input-wrap">
              <input
                type="search"
                className="form-input"
                placeholder="Search products..."
                aria-label="Search products"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="btn btn-outline btn-sm"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="filter-dropdowns-grid" aria-label="Filter products by criteria">
            <div className="filter-field">
              <label htmlFor="filter-category" className="filter-field-label">
                Category
              </label>
              <select
                id="filter-category"
                className="form-input filter-select"
                value={selectedCategory}
                onChange={(event) => handleSelectCategory(event.target.value)}
              >
                <option value="All">All Categories ({allProducts.length})</option>
                {allCategories.map((category) => (
                  <option key={category.slug} value={category.name}>
                    {category.name} ({category.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="filter-price" className="filter-field-label">
                Price Range
              </label>
              <select
                id="filter-price"
                className="form-input filter-select"
                value={priceRange}
                onChange={(event) => setPriceRange(event.target.value)}
              >
                <option value="all">All Prices</option>
                <option value="under-2000">Under &#8377;2,000</option>
                <option value="2000-10000">&#8377;2,000 &ndash; &#8377;10,000</option>
                <option value="10000-50000">&#8377;10,000 &ndash; &#8377;50,000</option>
                <option value="over-50000">&#8377;50,000 &amp; Above</option>
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="filter-rating" className="filter-field-label">
                Rating
              </label>
              <select
                id="filter-rating"
                className="form-input filter-select"
                value={minRating}
                onChange={(event) => setMinRating(event.target.value)}
              >
                <option value="all">All Ratings</option>
                <option value="4.5">4.5★ &amp; Up</option>
                <option value="4">4.0★ &amp; Up</option>
                <option value="3.5">3.5★ &amp; Up</option>
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="filter-other" className="filter-field-label">
                Availability &amp; Other
              </label>
              <select
                id="filter-other"
                className="form-input filter-select"
                value={otherFilter}
                onChange={(event) => setOtherFilter(event.target.value)}
              >
                <option value="all">All Items</option>
                <option value="in-stock">In Stock Only</option>
                <option value="low-stock">Limited Stock (&le; 10)</option>
                <option value="top-rated">Top Rated &amp; In Stock</option>
                <option value="wishlist">Saved in Wishlist</option>
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="filter-sort" className="filter-field-label">
                Sort By
              </label>
              <select
                id="filter-sort"
                className="form-input filter-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        <div className="section-header-row" style={{ marginBottom: 20 }}>
          <p className="page-subtitle tabular-nums">
            Showing {displayedProducts.length} of {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </p>
        </div>

        {loading ? (
          <div className="empty-state-card">
            <p>Loading catalog products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state-card">
            <h2>No products found</h2>
            <p className="page-subtitle">
              No products matched your selected category, price, rating, or availability filters.
              Try adjusting or resetting your filters.
            </p>
            <button type="button" onClick={handleClearFilters} className="btn btn-primary">
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {displayedProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>

            {hasMore && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="btn btn-outline"
                >
                  Load More Products ({filteredProducts.length - displayedProducts.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
