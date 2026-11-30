import { CATEGORIES, PRODUCTS } from '../data/products';
import { convertUsdToInr } from '../utils/currency';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

const FEATURED_CATEGORY_SLUGS = [
  'smartphones',
  'laptops',
  'furniture',
  'fragrances',
  'beauty',
];

const VISUAL_FALLBACK_BY_KEYWORD = {
  smartphones: 'smartwatch',
  laptops: 'keyboard',
  tablets: 'keyboard',
  'mobile-accessories': 'headphones',
  furniture: 'lamp',
  'home-decoration': 'lamp',
  'kitchen-accessories': 'kettle',
  beauty: 'serum',
  fragrances: 'serum',
  'skin-care': 'sunscreen',
};

let cachedProducts = null;
let inFlightRequest = null;

function isSafeHttpsUrl(url) {
  return typeof url === 'string' && url.startsWith('https://');
}

export function formatCategoryName(slug) {
  if (!slug || typeof slug !== 'string') {
    return 'General';
  }
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function mapDummyJsonProduct(item) {
  const categorySlug =
    typeof item.category === 'string' && item.category.trim()
      ? item.category.trim().toLowerCase()
      : 'general';
  const categoryLabel = formatCategoryName(categorySlug);

  const rawImage = isSafeHttpsUrl(item.thumbnail)
    ? item.thumbnail
    : Array.isArray(item.images) && isSafeHttpsUrl(item.images[0])
      ? item.images[0]
      : '';

  const detailImage =
    Array.isArray(item.images) && isSafeHttpsUrl(item.images[0])
      ? item.images[0]
      : rawImage;

  return {
    id: Number(item.id),
    name: typeof item.title === 'string' ? item.title : 'Product',
    description: typeof item.description === 'string' ? item.description : '',
    brand: typeof item.brand === 'string' ? item.brand : '',
    price: convertUsdToInr(item.price),
    image: rawImage,
    detailImage,
    visualType: VISUAL_FALLBACK_BY_KEYWORD[categorySlug] || 'backpack',
    category: categoryLabel,
    categorySlug,
    rating: Number(Number(item.rating || 4.5).toFixed(1)),
    stock: Math.max(0, Math.floor(Number(item.stock ?? 10))),
    source: 'dummyjson',
  };
}

export async function fetchAllProducts() {
  if (cachedProducts) {
    return cachedProducts;
  }

  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);

      const response = await fetch(`${DUMMYJSON_BASE_URL}/products?limit=0`, {
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`DummyJSON responded with status ${response.status}`);
      }

      const data = await response.json();
      const mapped = Array.isArray(data.products)
        ? data.products.map(mapDummyJsonProduct).filter(Boolean)
        : [];

      if (mapped.length === 0) {
        throw new Error('No products returned from API');
      }

      cachedProducts = mapped;
      return mapped;
    } catch {
      return PRODUCTS.map((item) => ({
        ...item,
        categorySlug: item.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      }));
    } finally {
      inFlightRequest = null;
    }
  })();

  return inFlightRequest;
}

export async function fetchApiCategories() {
  const products = await fetchAllProducts();
  const categoryMap = new Map();

  for (const product of products) {
    const slug = product.categorySlug || product.category.toLowerCase();
    if (!categoryMap.has(slug)) {
      categoryMap.set(slug, {
        slug,
        name: product.category,
        image: product.image,
        count: 1,
        topRating: product.rating,
      });
    } else {
      const existing = categoryMap.get(slug);
      existing.count += 1;
      if (product.rating > existing.topRating && product.image) {
        existing.image = product.image;
        existing.topRating = product.rating;
      }
    }
  }

  const derived = Array.from(categoryMap.values()).map((cat) => ({
    slug: cat.slug,
    name: cat.name,
    image: cat.image,
    count: cat.count,
    description: `${cat.count} ${cat.count === 1 ? 'product' : 'products'} available`,
  }));

  if (derived.length > 0) {
    return derived;
  }

  return CATEGORIES.map((cat) => ({
    slug: cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: cat.name,
    image: cat.image,
    count: 4,
    description: cat.description,
  }));
}

export async function fetchFeaturedCategories() {
  const allCategories = await fetchApiCategories();
  const preferred = [];
  const usedSlugs = new Set();

  for (const slug of FEATURED_CATEGORY_SLUGS) {
    const match = allCategories.find((cat) => cat.slug === slug);
    if (match) {
      usedSlugs.add(match.slug);
      preferred.push(match);
    }
  }

  for (const cat of allCategories) {
    if (preferred.length >= 5) {
      break;
    }
    if (!usedSlugs.has(cat.slug)) {
      usedSlugs.add(cat.slug);
      preferred.push(cat);
    }
  }

  return preferred;
}

export async function fetchFeaturedProducts() {
  const allProducts = await fetchAllProducts();
  const featured = [];
  const usedCategories = new Set();

  for (const slug of FEATURED_CATEGORY_SLUGS) {
    const match = allProducts.find((product) => product.categorySlug === slug);
    if (match) {
      usedCategories.add(match.categorySlug);
      featured.push(match);
    }
  }

  for (const product of allProducts) {
    if (featured.length >= 8) {
      break;
    }
    if (!usedCategories.has(product.categorySlug)) {
      usedCategories.add(product.categorySlug);
      featured.push(product);
    }
  }

  return featured.length > 0 ? featured : allProducts.slice(0, 8);
}

export async function fetchProductById(productId) {
  const numericId = Number(productId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  if (cachedProducts) {
    const match = cachedProducts.find((item) => item.id === numericId);
    if (match) {
      return match;
    }
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);

    const response = await fetch(`${DUMMYJSON_BASE_URL}/products/${numericId}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    if (response.ok) {
      const raw = await response.json();
      return mapDummyJsonProduct(raw);
    }
  } catch {
    // Fall through to local fallback
  }

  return PRODUCTS.find((product) => product.id === numericId) || null;
}
