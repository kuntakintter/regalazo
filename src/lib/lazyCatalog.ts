import type { Product } from '@/data/products';

let cachedAllProducts: Product[] | null = null;
let pendingPromise: Promise<Product[]> | null = null;

export function getCachedAllSiteProducts(): Product[] | null {
  return cachedAllProducts;
}

export function loadAllSiteProducts(): Promise<Product[]> {
  if (cachedAllProducts) {
    return Promise.resolve(cachedAllProducts);
  }
  if (!pendingPromise) {
    pendingPromise = import('@/data/allCatalogProducts').then((mod) => {
      cachedAllProducts = mod.ALL_SITE_PRODUCTS;
      return cachedAllProducts;
    });
  }
  return pendingPromise;
}

export async function findProductByIdLazy(id: string): Promise<Product | undefined> {
  const mod = await import('@/data/allCatalogProducts');
  cachedAllProducts = mod.ALL_SITE_PRODUCTS;
  return mod.findProductById(id);
}
