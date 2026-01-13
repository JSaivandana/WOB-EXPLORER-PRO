
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  BookOpen, 
  Search, 
  Terminal, 
  RefreshCw, 
  ChevronRight, 
  Star,
  Loader2,
  Trash2,
  Home,
  Clock,
  Info,
  Layers,
  ShoppingBag,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  BookMarked
} from 'lucide-react';
import { db } from '../store/db';
import { ScraperService } from '../services/geminiService';
import { Navigation, Category, Product, ProductDetail, Review, ScrapeStatus, ViewHistory } from '../types';

const scraper = new ScraperService();

// --- Types for Routing ---
type Page = 'HOME' | 'ABOUT' | 'HISTORY' | 'CATEGORY' | 'PRODUCT';

// --- Components ---

const SkeletonCard = () => (
  <div className="bg-white rounded-xl border border-slate-100 p-4 animate-pulse">
    <div className="aspect-[3/4] bg-slate-100 rounded-lg mb-4"></div>
    <div className="h-4 bg-slate-100 rounded w-3/4 mb-2"></div>
    <div className="h-3 bg-slate-50 rounded w-1/2"></div>
  </div>
);

const Navbar = ({ activePage, setPage }: { activePage: Page, setPage: (p: Page) => void }) => (
  <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b z-50 px-6 flex items-center justify-between">
    <div 
      className="flex items-center gap-2 cursor-pointer" 
      onClick={() => setPage('HOME')}
    >
      <div className="bg-blue-600 p-1.5 rounded-lg text-white">
        <BookOpen className="w-6 h-6" />
      </div>
      <span className="text-xl font-black tracking-tight text-slate-900 hidden sm:inline">WOB EXPLORER</span>
    </div>
    
    <div className="flex items-center gap-1 sm:gap-4">
      <button 
        onClick={() => setPage('HOME')}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activePage === 'HOME' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
      >
        <Home className="w-4 h-4" /> <span className="hidden sm:inline">Home</span>
      </button>
      <button 
        onClick={() => setPage('HISTORY')}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activePage === 'HISTORY' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
      >
        <Clock className="w-4 h-4" /> <span className="hidden sm:inline">History</span>
      </button>
      <button 
        onClick={() => setPage('ABOUT')}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activePage === 'ABOUT' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
      >
        <Info className="w-4 h-4" /> <span className="hidden sm:inline">About</span>
      </button>
    </div>
  </nav>
);

const SectionHeader = ({ title, subtitle, action }: { title: string, subtitle?: string, action?: React.ReactNode }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
    <div>
      <h2 className="text-3xl font-black text-slate-900 tracking-tight">{title}</h2>
      {subtitle && <p className="text-slate-500 font-medium mt-1">{subtitle}</p>}
    </div>
    {action}
  </div>
);

// --- Page Views ---

const HomeView = ({ onSelectHeading }: { onSelectHeading: (id: string) => void }) => {
  const [loading, setLoading] = useState(false);
  const [navs, setNavs] = useState<Navigation[]>(db.navigations);

  const triggerSync = async () => {
    setLoading(true);
    const job = db.addJob('platform-sync', 'NAVIGATION');
    try {
      const results = await scraper.scrapeNavigation();
      const updatedNavs = results.map((r: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        title: r.title,
        slug: r.slug,
        lastScrapedAt: new Date().toISOString()
      }));
      db.navigations = updatedNavs;
      db.save();
      setNavs(updatedNavs);
      db.updateJob(job.id, { status: ScrapeStatus.COMPLETED });
    } catch (e: any) {
      db.updateJob(job.id, { status: ScrapeStatus.FAILED, errorLog: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 sm:p-16 mb-16 text-white text-center">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="grid grid-cols-6 gap-4 transform -rotate-12 translate-x-20">
            {[...Array(24)].map((_, i) => <div key={i} className="aspect-[3/4] bg-white rounded-lg"></div>)}
          </div>
        </div>
        
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-600/30 text-blue-300 px-4 py-1.5 rounded-full text-xs font-bold mb-6 backdrop-blur-md border border-blue-500/20">
            <Sparkles className="w-3 h-3" /> PRODUCTION PRODUCT EXPLORER
          </div>
          <h1 className="text-4xl sm:text-6xl font-black mb-6 leading-tight">World of Books <span className="text-blue-500">Inventory</span> Engine</h1>
          <p className="text-slate-400 text-lg mb-8 leading-relaxed">
            Real-time scraping simulations powered by Gemini Flash 2.5. Navigate deep hierarchies, extract rich metadata, and maintain ethical crawling standards.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={triggerSync}
              disabled={loading}
              className="w-full sm:w-auto bg-white text-slate-900 px-8 py-4 rounded-xl font-bold hover:bg-slate-100 transition-all flex items-center justify-center gap-2 shadow-xl"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
              {navs.length > 0 ? 'Sync Navigation' : 'Start Exploration'}
            </button>
            <a href="https://worldofbooks.com" target="_blank" rel="noreferrer" className="text-slate-400 text-sm font-bold hover:text-white transition-colors underline underline-offset-4 decoration-slate-700">Visit Source Site</a>
          </div>
        </div>
      </div>

      <SectionHeader 
        title="Departments" 
        subtitle="High-level navigation headings extracted via live scraping" 
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {navs.map((nav) => (
          <div 
            key={nav.id} 
            onClick={() => onSelectHeading(nav.id)}
            className="group bg-white border border-slate-200 p-8 rounded-2xl hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/10 transition-all cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Layers className="w-16 h-16 text-slate-900" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">{nav.title}</h3>
            <p className="text-slate-500 text-sm mb-6">Explore the full range of items within our {nav.title.toLowerCase()} collection.</p>
            <div className="flex items-center text-blue-600 text-sm font-bold group-hover:translate-x-1 transition-transform">
              Browse Categories <ArrowRight className="w-4 h-4 ml-2" />
            </div>
          </div>
        ))}
        {navs.length === 0 && !loading && (
          <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center text-slate-400">
            <Layers className="w-12 h-12 mb-4" />
            <p className="font-medium">No navigation data stored yet.</p>
            <p className="text-xs">Click "Start Exploration" to run the initial scrape.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const CategoryView = ({ 
  headingId, 
  onSelectProduct, 
  onBack 
}: { 
  headingId: string, 
  onSelectProduct: (p: Product) => void, 
  onBack: () => void 
}) => {
  const heading = useMemo(() => db.navigations.find(n => n.id === headingId), [headingId]);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>(db.categories.filter(c => c.navigationId === headingId));
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    if (activeCat) {
      setProducts(db.products.filter(p => p.categoryId === activeCat));
    }
  }, [activeCat]);

  const scrapeCats = async () => {
    if (!heading) return;
    setLoading(true);
    const job = db.addJob(heading.slug, 'CATEGORY');
    try {
      const results = await scraper.scrapeCategories(heading.title);
      const newCats = results.map((r: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        navigationId: headingId,
        parentId: null,
        title: r.title,
        slug: r.slug,
        productCount: r.productCount,
        lastScrapedAt: new Date().toISOString()
      }));
      db.categories = [...db.categories, ...newCats];
      db.save();
      setCategories(prev => [...prev, ...newCats]);
      db.updateJob(job.id, { status: ScrapeStatus.COMPLETED });
    } catch (e: any) {
      db.updateJob(job.id, { status: ScrapeStatus.FAILED, errorLog: e.message });
    } finally {
      setLoading(false);
    }
  };

  const scrapeProds = async () => {
    if (!activeCat) return;
    const cat = categories.find(c => c.id === activeCat);
    if (!cat) return;
    setLoadingProducts(true);
    const job = db.addJob(cat.slug, 'PRODUCT');
    try {
      const results = await scraper.scrapeProducts(cat.title);
      const newProds = results.map((r: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        sourceId: r.sourceId,
        title: r.title,
        author: r.author,
        price: r.price,
        currency: 'GBP',
        imageUrl: r.imageUrl,
        sourceUrl: `https://worldofbooks.com/product/${r.sourceId}`,
        lastScrapedAt: new Date().toISOString(),
        categoryId: activeCat
      }));
      db.products = [...db.products, ...newProds];
      db.save();
      setProducts(prev => [...prev, ...newProds]);
      db.updateJob(job.id, { status: ScrapeStatus.COMPLETED });
    } catch (e: any) {
      db.updateJob(job.id, { status: ScrapeStatus.FAILED, errorLog: e.message });
    } finally {
      setLoadingProducts(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <button 
        onClick={onBack}
        className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold mb-8 group"
      >
        <ChevronRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
        Back to Departments
      </button>

      <SectionHeader 
        title={heading?.title || 'Category View'} 
        subtitle="Drill down into specific book genres and collections"
        action={
          <button 
            disabled={loading}
            onClick={scrapeCats}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Refresh Categories
          </button>
        }
      />

      {/* Categories Horizontal Scrolling/Wrap */}
      <div className="flex flex-wrap gap-2 mb-12">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all border ${
              activeCat === cat.id 
                ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' 
                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
            }`}
          >
            {cat.title} <span className={`ml-1 text-[10px] ${activeCat === cat.id ? 'text-blue-200' : 'text-slate-400'}`}>({cat.productCount})</span>
          </button>
        ))}
        {categories.length === 0 && !loading && (
          <div className="w-full text-center py-10 bg-slate-50 border-2 border-dashed rounded-2xl text-slate-400 font-medium">
            No categories available. Please trigger a scrape.
          </div>
        )}
      </div>

      {activeCat && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900">
              {categories.find(c => c.id === activeCat)?.title}
            </h3>
            <button 
              disabled={loadingProducts}
              onClick={scrapeProds}
              className="text-blue-600 text-sm font-bold hover:underline flex items-center gap-1"
            >
              {loadingProducts ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Fetch Latest
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {products.map(p => (
              <div 
                key={p.id} 
                onClick={() => onSelectProduct(p)}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-2xl hover:shadow-slate-200 transition-all cursor-pointer"
              >
                <div className="aspect-[3/4] overflow-hidden bg-slate-50 relative">
                  <img src={p.imageUrl || `https://picsum.photos/seed/${p.sourceId}/300/400`} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-[10px] font-black shadow-sm text-blue-600">£{p.price.toFixed(2)}</div>
                </div>
                <div className="p-3">
                  <h4 className="font-bold text-xs line-clamp-2 leading-tight h-8 mb-1">{p.title}</h4>
                  <p className="text-[10px] text-slate-400 truncate">{p.author}</p>
                </div>
              </div>
            ))}
            {loadingProducts && [...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            {!loadingProducts && products.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-300">
                <ShoppingBag className="w-12 h-12 mb-4" />
                <p className="font-bold">No products found</p>
                <p className="text-xs">Click "Fetch Latest" to trigger on-demand scraping.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ProductDetailView = ({ product, onBack, onSelectProduct }: { product: Product, onBack: () => void, onSelectProduct: (p: Product) => void }) => {
  const [detail, setDetail] = useState<ProductDetail | null>(db.details[product.id] || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!db.details[product.id]) {
      const fetch = async () => {
        setLoading(true);
        try {
          const res = await scraper.scrapeProductDetail(product.title);
          const newDetail: ProductDetail = {
            productId: product.id,
            description: res.description,
            specs: res.specs,
            ratingsAvg: res.ratingsAvg,
            reviewsCount: res.reviews.length,
            recommendations: res.recommendations
          };
          db.details[product.id] = newDetail;
          db.reviews[product.id] = res.reviews;
          db.save();
          setDetail(newDetail);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      fetch();
    }
    // Record in history
    db.addHistory(product.title, 'PRODUCT', `/product/${product.id}`);
  }, [product]);

  return (
    <div className="max-w-5xl mx-auto py-12 px-6 animate-in fade-in duration-700">
      <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-900 font-bold mb-8 group">
        <ChevronRight className="w-4 h-4 rotate-180 mr-2 group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-6" />
          <h2 className="text-xl font-black text-slate-900 mb-2">Analyzing Product Page</h2>
          <p className="text-slate-500">Extracting reviews, specs, and related items...</p>
        </div>
      ) : detail ? (
        <div className="space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
            <div className="md:col-span-2">
              <div className="sticky top-24">
                <img 
                  src={product.imageUrl || `https://picsum.photos/seed/${product.sourceId}/600/800`} 
                  alt={product.title} 
                  className="w-full rounded-2xl shadow-2xl border"
                />
              </div>
            </div>
            <div className="md:col-span-3 space-y-8">
              <div>
                <h1 className="text-4xl font-black text-slate-900 leading-tight mb-4">{product.title}</h1>
                <p className="text-xl text-slate-500 mb-6">by <span className="text-slate-900 font-bold">{product.author}</span></p>
                <div className="flex items-center gap-6">
                  <div className="text-3xl font-black text-blue-600">£{product.price.toFixed(2)}</div>
                  <div className="flex items-center gap-1.5 bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-full text-sm font-bold border border-yellow-100">
                    <Star className="w-4 h-4 fill-current" />
                    {detail.ratingsAvg} <span className="text-slate-400 font-normal">({detail.reviewsCount} reviews)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {Object.entries(detail.specs).map(([k, v]) => (
                  <div key={k} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="text-[10px] uppercase font-black text-slate-400 mb-1">{k}</div>
                    <div className="text-sm font-bold text-slate-900">{String(v)}</div>
                  </div>
                ))}
              </div>

              <div className="prose prose-slate max-w-none">
                <h3 className="text-xl font-black mb-4">Description</h3>
                <p className="text-slate-600 leading-relaxed">{detail.description}</p>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <section>
            <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-blue-500" /> Related Products
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {detail.recommendations.map((rec, i) => (
                <div 
                  key={i} 
                  onClick={() => {
                    const existing = db.products.find(p => p.sourceId === rec.sourceId);
                    if (existing) onSelectProduct(existing);
                    else {
                      // Add temporary dummy if not found
                      const dummy: Product = {
                        id: Math.random().toString(36).substr(2, 9),
                        sourceId: rec.sourceId!,
                        title: rec.title!,
                        author: rec.author!,
                        price: rec.price || 9.99,
                        currency: 'GBP',
                        imageUrl: `https://picsum.photos/seed/${rec.sourceId}/300/400`,
                        sourceUrl: '',
                        lastScrapedAt: new Date().toISOString(),
                        categoryId: product.categoryId
                      };
                      db.products.push(dummy);
                      db.save();
                      onSelectProduct(dummy);
                    }
                  }}
                  className="group cursor-pointer"
                >
                  <div className="aspect-[3/4] bg-slate-50 rounded-xl overflow-hidden mb-3 border border-slate-200">
                    <img src={`https://picsum.photos/seed/${rec.sourceId}/300/400`} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">{rec.title}</h4>
                  <p className="text-xs text-slate-500 truncate">{rec.author}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section>
            <h3 className="text-2xl font-black text-slate-900 mb-8">Latest Reviews</h3>
            <div className="space-y-4">
              {db.reviews[product.id]?.map(rev => (
                <div key={rev.id} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
                   <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-black text-slate-900">{rev.author}</div>
                        <div className="text-[10px] text-slate-400 font-medium">Verified Purchase • World of Books User</div>
                      </div>
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'text-yellow-400 fill-current' : 'text-slate-200'}`} />
                        ))}
                      </div>
                   </div>
                   <p className="text-slate-600 leading-relaxed text-sm italic">"{rev.text}"</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
};

const HistoryView = () => {
  const [history, setHistory] = useState<ViewHistory[]>(db.history);
  
  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <SectionHeader title="Browsing History" subtitle="Your local path through the inventory engine" />
      <div className="space-y-4">
        {history.map(item => (
          <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${item.type === 'PRODUCT' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                {item.type === 'PRODUCT' ? <BookMarked className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
              </div>
              <div>
                <div className="font-bold text-slate-900">{item.title}</div>
                <div className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">{item.type} • {new Date(item.createdAt).toLocaleString()}</div>
              </div>
            </div>
          </div>
        ))}
        {history.length === 0 && (
          <div className="py-20 text-center text-slate-400 font-medium bg-slate-50 border-2 border-dashed rounded-3xl">
            No history yet. Start browsing books!
          </div>
        )}
      </div>
    </div>
  );
};

const AboutView = () => (
  <div className="max-w-3xl mx-auto py-12 px-6">
    <SectionHeader title="About the Platform" subtitle="Production-minded product exploration demo" />
    <div className="prose prose-slate max-w-none space-y-8">
      <div className="bg-blue-50 border border-blue-100 p-8 rounded-3xl">
        <h3 className="text-blue-900 font-black mt-0">Technical Overview</h3>
        <p className="text-blue-800/80 leading-relaxed">
          This application simulates a high-performance backend architecture where real-time scrapers (Crawlee/Playwright) 
          are triggered on-demand by user navigation. It adheres to ethical scraping guidelines by implementing
          aggressive local caching and deduplication logic.
        </p>
      </div>

      <div className="space-y-4">
        <h4 className="text-xl font-black text-slate-900">Key Features</h4>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none p-0">
          {[
            { icon: <Layers className="w-4 h-4 text-blue-500" />, t: "Hierarchical Navigation", d: "Headings → Categories → Products" },
            { icon: <RefreshCw className="w-4 h-4 text-green-500" />, t: "On-Demand Scraping", d: "Trigger crawls from client actions" },
            { icon: <Terminal className="w-4 h-4 text-purple-500" />, t: "Scrape Status Logs", d: "Real-time visibility into job status" },
            { icon: <Sparkles className="w-4 h-4 text-yellow-500" />, t: "Rich Metadata", d: "Deep extraction of reviews and specs" }
          ].map((feat, i) => (
            <li key={i} className="bg-white border p-4 rounded-xl flex items-start gap-3 shadow-sm">
              <div className="mt-1">{feat.icon}</div>
              <div>
                <div className="font-bold text-sm text-slate-900">{feat.t}</div>
                <div className="text-xs text-slate-500">{feat.d}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-slate-900 text-white p-8 rounded-3xl">
        <h4 className="font-black mb-4">README / Usage</h4>
        <ol className="text-slate-400 text-sm space-y-4">
          <li>1. Start at the <strong className="text-white">Home</strong> tab and click "Start Exploration" to scrape top-level categories.</li>
          <li>2. Select a <strong className="text-white">Department</strong> card to see sub-categories.</li>
          <li>3. Select a <strong className="text-white">Category</strong> bubble and click "Fetch Latest" to crawl product tiles.</li>
          <li>4. Click a <strong className="text-white">Product</strong> to see full rich details including reviews and AI-generated recommendations.</li>
          <li>5. Monitor the <strong className="text-white">System Console</strong> at the bottom for job progress.</li>
        </ol>
      </div>
    </div>
  </div>
);

// --- Main App Logic ---

const ConsoleOverlay = ({ jobs }: { jobs: any[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const runningJobs = jobs.filter(j => j.status === 'RUNNING').length;

  return (
    <div className={`fixed bottom-0 right-0 z-[60] p-4 transition-all duration-500 ${isOpen ? 'w-full md:w-[500px]' : 'w-auto'}`}>
      <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-6 py-3 bg-slate-800/50 hover:bg-slate-800 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Terminal className={`w-4 h-4 ${runningJobs > 0 ? 'text-yellow-400' : 'text-blue-400'}`} />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              System Logs {runningJobs > 0 && `• ${runningJobs} RUNNING`}
            </span>
          </div>
          {isOpen ? <X className="w-4 h-4 text-slate-500" /> : <Menu className="w-4 h-4 text-slate-500" />}
        </button>
        
        {isOpen && (
          <div className="h-64 overflow-y-auto p-4 font-mono text-[10px] space-y-3">
            {jobs.map(job => (
              <div key={job.id} className="border-l border-slate-700 pl-3">
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>{job.id}</span>
                  <span>{new Date(job.startedAt).toLocaleTimeString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={
                    job.status === 'RUNNING' ? 'text-yellow-400 animate-pulse' :
                    job.status === 'COMPLETED' ? 'text-green-400' : 'text-red-400'
                  }>[{job.status}]</span>
                  <span className="text-slate-300 truncate">{job.targetType}: {job.targetUrl}</span>
                </div>
              </div>
            ))}
            {jobs.length === 0 && <div className="text-slate-600 italic">No activity logs...</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [page, setPage] = useState<Page>('HOME');
  const [activeHeading, setActiveHeading] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [jobs, setJobs] = useState(db.jobs);

  // Poll for job updates to UI
  useEffect(() => {
    const interval = setInterval(() => setJobs([...db.jobs]), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectHeading = (id: string) => {
    setActiveHeading(id);
    setPage('CATEGORY');
  };

  const handleSelectProduct = (p: Product) => {
    setActiveProduct(p);
    setPage('PRODUCT');
  };

  const renderContent = () => {
    switch (page) {
      case 'HOME':
        return <HomeView onSelectHeading={handleSelectHeading} />;
      case 'ABOUT':
        return <AboutView />;
      case 'HISTORY':
        return <HistoryView />;
      case 'CATEGORY':
        return activeHeading ? (
          <CategoryView 
            headingId={activeHeading} 
            onSelectProduct={handleSelectProduct} 
            onBack={() => setPage('HOME')} 
          />
        ) : <HomeView onSelectHeading={handleSelectHeading} />;
      case 'PRODUCT':
        return activeProduct ? (
          <ProductDetailView 
            product={activeProduct} 
            onBack={() => setPage('CATEGORY')} 
            onSelectProduct={handleSelectProduct}
          />
        ) : <HomeView onSelectHeading={handleSelectHeading} />;
      default:
        return <HomeView onSelectHeading={handleSelectHeading} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-16 selection:bg-blue-100 selection:text-blue-900">
      <Navbar activePage={page} setPage={setPage} />
      
      <main>
        {renderContent()}
      </main>

      <ConsoleOverlay jobs={jobs} />

      {/* Global Persistence Control */}
      <div className="fixed bottom-6 left-6 z-50">
        <button 
          onClick={() => { if(confirm("Clear local database and reset explorer?")) db.clear(); window.location.reload(); }}
          className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-red-500 rounded-full shadow-lg transition-all hover:scale-110"
          title="Reset Platform"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
