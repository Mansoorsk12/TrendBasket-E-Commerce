import { CUSTOM_PRODUCTS } from '../data/customProducts';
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
  electronics: 'headphones',
  fashion: 'handbag',
  accessories: 'watch',
  'home & living': 'lamp',
  furniture: 'lamp',
  'home-decoration': 'lamp',
  'kitchen-accessories': 'kettle',
  beauty: 'serum',
  fragrances: 'serum',
  'skin-care': 'sunscreen',
};

let cachedRemoteProducts = null;
let inFlightRemoteRequest = null;

function isSafeHttpsUrl(url) {
  return typeof url === 'string' && url.startsWith('https://');
}

function isValidImageSource(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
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

function toSlug(value) {
  return String(value || 'general')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'general';
}

function normalizeCustomProduct(item, index) {
  if (!item || typeof item !== 'object') return null;

  const rawId = item.id;
  const parsedNumericId = Number(rawId);
  const id =
    rawId !== undefined && rawId !== null && rawId !== ''
      ? Number.isFinite(parsedNumericId) && parsedNumericId > 0
        ? parsedNumericId
        : String(rawId).trim()
      : 10001 + index;

  const category =
    typeof item.category === 'string' && item.category.trim()
      ? item.category.trim()
      : 'General';
  const categorySlug = toSlug(item.categorySlug || category);

  const image = isValidImageSource(item.image) ? item.image.trim() : '';
  const detailImage = isValidImageSource(item.detailImage)
    ? item.detailImage.trim()
    : image;

  const visualKeyword = category.toLowerCase();
  const defaultVisual =
    VISUAL_FALLBACK_BY_KEYWORD[categorySlug] ||
    VISUAL_FALLBACK_BY_KEYWORD[visualKeyword] ||
    'backpack';

  return {
    id,
    name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'Custom Product',
    description: typeof item.description === 'string' ? item.description.trim() : '',
    brand: typeof item.brand === 'string' ? item.brand.trim() : '',
    price: Math.max(0, Math.round(Number(item.price) || 0)),
    image,
    detailImage,
    visualType:
      typeof item.visualType === 'string' && item.visualType.trim()
        ? item.visualType.trim()
        : defaultVisual,
    category,
    categorySlug,
    rating: Math.min(5, Math.max(0, Number(Number(item.rating ?? 4.8).toFixed(1)))),
    stock: Math.max(0, Math.floor(Number(item.stock ?? 15))),
    featured: item.featured !== false,
    source: 'custom',
  };
}

export function getCustomProducts() {
  const inlineAddedProducts = PRODUCTS.filter((item) => Number(item?.id) > 20);
  const combined = [
    ...(Array.isArray(CUSTOM_PRODUCTS) ? CUSTOM_PRODUCTS : []),
    ...inlineAddedProducts,
  ];
  return combined.map(normalizeCustomProduct).filter(Boolean);
}

function mergeCatalogProducts(customList, baseList) {
  const seenIds = new Set();
  const merged = [];

  for (const product of customList) {
    const key = String(product.id);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(product);
    }
  }

  for (const product of baseList) {
    const key = String(product.id);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(product);
    }
  }

  return merged;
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
  const customProducts = getCustomProducts();

  if (cachedRemoteProducts) {
    return mergeCatalogProducts(customProducts, cachedRemoteProducts);
  }

  if (inFlightRemoteRequest) {
    const baseProducts = await inFlightRemoteRequest;
    return mergeCatalogProducts(customProducts, baseProducts);
  }

  inFlightRemoteRequest = (async () => {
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

      cachedRemoteProducts = mapped;
      return mapped;
    } catch {
      return PRODUCTS.map((item) => ({
        ...item,
        categorySlug: toSlug(item.category),
      }));
    } finally {
      inFlightRemoteRequest = null;
    }
  })();

  const baseProducts = await inFlightRemoteRequest;
  return mergeCatalogProducts(customProducts, baseProducts);
}

export async function fetchApiCategories() {
  const products = await fetchAllProducts();
  const categoryMap = new Map();

  for (const product of products) {
    const slug = product.categorySlug || toSlug(product.category);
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
      if (!existing.image && product.image) {
        existing.image = product.image;
      } else if (product.rating > existing.topRating && product.image) {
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
    slug: toSlug(cat.name),
    name: cat.name,
    image: cat.image,
    count: 4,
    description: cat.description,
  }));
}

export async function fetchFeaturedCategories() {
  const allCategories = await fetchApiCategories();
  const customCategories = new Set(
    getCustomProducts().map((item) => item.categorySlug)
  );
  const preferred = [];
  const usedSlugs = new Set();

  for (const cat of allCategories) {
    if (customCategories.has(cat.slug) && !usedSlugs.has(cat.slug)) {
      usedSlugs.add(cat.slug);
      preferred.push(cat);
    }
  }

  for (const slug of FEATURED_CATEGORY_SLUGS) {
    if (preferred.length >= 5) break;
    const match = allCategories.find((cat) => cat.slug === slug);
    if (match && !usedSlugs.has(match.slug)) {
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
  const customFeatured = allProducts.filter(
    (product) => product.source === 'custom' && product.featured !== false
  );
  const featured = [...customFeatured];
  const seenIds = new Set(featured.map((product) => String(product.id)));
  const usedCategories = new Set(featured.map((product) => product.categorySlug));

  for (const slug of FEATURED_CATEGORY_SLUGS) {
    const match = allProducts.find(
      (product) => product.categorySlug === slug && !seenIds.has(String(product.id))
    );
    if (match) {
      seenIds.add(String(match.id));
      usedCategories.add(match.categorySlug);
      featured.push(match);
    }
  }

  const targetCount = Math.max(8, customFeatured.length + 4);
  for (const product of allProducts) {
    if (featured.length >= targetCount) {
      break;
    }
    if (!seenIds.has(String(product.id)) && !usedCategories.has(product.categorySlug)) {
      seenIds.add(String(product.id));
      usedCategories.add(product.categorySlug);
      featured.push(product);
    }
  }

  return featured.length > 0 ? featured : allProducts.slice(0, 8);
}

export async function fetchProductById(productId) {
  const customMatch = getCustomProducts().find(
    (item) => String(item.id) === String(productId)
  );
  if (customMatch) {
    return customMatch;
  }

  const numericId = Number(productId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  if (cachedRemoteProducts) {
    const match = cachedRemoteProducts.find((item) => item.id === numericId);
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
