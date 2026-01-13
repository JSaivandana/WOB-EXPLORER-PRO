
import { Navigation, Category, Product, ProductDetail, Review, ScrapeJob, ScrapeStatus, ViewHistory } from '../types';

class MockDB {
  navigations: Navigation[] = [];
  categories: Category[] = [];
  products: Product[] = [];
  details: Record<string, ProductDetail> = {};
  reviews: Record<string, Review[]> = {};
  jobs: ScrapeJob[] = [];
  history: ViewHistory[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const saved = localStorage.getItem('wob_db_v2');
    if (saved) {
      const data = JSON.parse(saved);
      this.navigations = data.navigations || [];
      this.categories = data.categories || [];
      this.products = data.products || [];
      this.details = data.details || {};
      this.reviews = data.reviews || {};
      this.jobs = data.jobs || [];
      this.history = data.history || [];
    }
  }

  save() {
    localStorage.setItem('wob_db_v2', JSON.stringify({
      navigations: this.navigations,
      categories: this.categories,
      products: this.products,
      details: this.details,
      reviews: this.reviews,
      jobs: this.jobs,
      history: this.history
    }));
  }

  addHistory(title: string, type: ViewHistory['type'], path: string) {
    const entry: ViewHistory = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      type,
      path,
      createdAt: new Date().toISOString()
    };
    this.history = [entry, ...this.history].slice(0, 50); // Keep last 50
    this.save();
  }

  addJob(url: string, type: any): ScrapeJob {
    const job: ScrapeJob = {
      id: Math.random().toString(36).substr(2, 9),
      targetUrl: url,
      targetType: type,
      status: ScrapeStatus.RUNNING,
      startedAt: new Date().toISOString()
    };
    this.jobs = [job, ...this.jobs];
    this.save();
    return job;
  }

  updateJob(id: string, updates: Partial<ScrapeJob>) {
    const index = this.jobs.findIndex(j => j.id === id);
    if (index !== -1) {
      this.jobs[index] = { ...this.jobs[index], ...updates };
      this.save();
    }
  }

  clear() {
    localStorage.removeItem('wob_db_v2');
    this.navigations = [];
    this.categories = [];
    this.products = [];
    this.details = {};
    this.reviews = {};
    this.jobs = [];
    this.history = [];
    this.save();
  }
}

export const db = new MockDB();
