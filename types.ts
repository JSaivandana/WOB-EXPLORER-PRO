
export interface Navigation {
  id: string;
  title: string;
  slug: string;
  lastScrapedAt: string;
}

export interface Category {
  id: string;
  navigationId: string;
  parentId: string | null;
  title: string;
  slug: string;
  productCount: number;
  lastScrapedAt: string;
}

export interface Product {
  id: string;
  sourceId: string;
  title: string;
  author: string;
  price: number;
  currency: string;
  imageUrl: string;
  sourceUrl: string;
  lastScrapedAt: string;
  categoryId: string;
}

export interface ProductDetail {
  productId: string;
  description: string;
  specs: Record<string, any>;
  ratingsAvg: number;
  reviewsCount: number;
  recommendations: Partial<Product>[];
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
}

export enum ScrapeStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface ScrapeJob {
  id: string;
  targetUrl: string;
  targetType: 'NAVIGATION' | 'CATEGORY' | 'PRODUCT';
  status: ScrapeStatus;
  startedAt: string;
  finishedAt?: string;
  errorLog?: string;
}

export interface ViewHistory {
  id: string;
  title: string;
  type: 'HOME' | 'CATEGORY' | 'PRODUCT';
  path: string;
  createdAt: string;
}
