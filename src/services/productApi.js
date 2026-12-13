const BASE_URL = "https://dummyjson.com/products";
export const PRODUCT_CACHE_KEY = "uomo_products_cache_v2";

const DEFAULT_COLORS = ["Black", "White", "Blue"];
const DEFAULT_SIZES = ["S", "M", "L", "XL"];

export function slugifyProductTitle(title) {
  return String(title || "product")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeProduct(item) {
  const price = Number(item.price) || 0;
  const discount = Number(item.discountPercentage) || 0;
  const title = item.title || "Untitled product";
  return {
    id: item.id,
    slug: `${slugifyProductTitle(title)}-${item.id}`,
    title,
    category: item.category || "General",
    brand: item.brand || "Uomo",
    price,
    offerPrice: discount > 0 ? Number((price * (1 - discount / 100)).toFixed(2)) : null,
    thumbnail: item.thumbnail || item.images?.[0] || "",
    images: Array.isArray(item.images) ? item.images : [],
    rating: Number(item.rating) || 0,
    stock: Number(item.stock) || 0,
    description: item.description || "",
    tags: Array.isArray(item.tags) ? item.tags : [],
    colors: Array.isArray(item.colors) && item.colors.length ? item.colors : DEFAULT_COLORS,
    sizes: Array.isArray(item.sizes) && item.sizes.length ? item.sizes : DEFAULT_SIZES,
  };
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Product service request failed (${response.status})`);
  return response.json();
}

export async function fetchProducts() {
  const data = await fetchJson(`${BASE_URL}?limit=0`);
  const products = (data.products || []).map(normalizeProduct);
  localStorage.setItem(PRODUCT_CACHE_KEY, JSON.stringify(products));
  return products;
}

export async function fetchCategories() {
  const data = await fetchJson(`${BASE_URL}/categories`);
  return (Array.isArray(data) ? data : []).map((category) =>
    typeof category === "string" ? category : category.name || category.slug,
  ).filter(Boolean);
}

export async function fetchProduct(id) {
  return normalizeProduct(await fetchJson(`${BASE_URL}/${id}`));
}

export const fetchProductById = fetchProduct;

export function readCachedProducts() {
  try {
    const cached = JSON.parse(localStorage.getItem(PRODUCT_CACHE_KEY) || "[]");
    return Array.isArray(cached) ? cached : [];
  } catch {
    return [];
  }
}
