import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

export default function Shop() {
  const { api } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  // API parameters from URL query
  const initialCategory = searchParams.get('category') || '';
  const initialOrganic = searchParams.get('organic') === 'true';

  // Filters State
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active filters
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [organicOnly, setOrganicOnly] = useState(initialOrganic);
  const [offersOnly, setOffersOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Sync state with URL params
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setOrganicOnly(searchParams.get('organic') === 'true');
  }, [searchParams]);

  // Fetch categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/products/categories');
        if (res.data.success) setCategories(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  // Fetch products when filters change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory) params.append('category', selectedCategory);
        if (organicOnly) params.append('organic', 'true');
        if (offersOnly) params.append('offers', 'true');
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);
        if (sortOption) params.append('sort', sortOption);
        params.append('page', page);
        params.append('limit', 9);

        const res = await api.get(`/products?${params.toString()}`);
        if (res.data.success) {
          setProducts(res.data.data);
          setTotalPages(res.data.pages);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, organicOnly, offersOnly, minPrice, maxPrice, sortOption, page]);

  const handleCategorySelect = (slug) => {
    setSelectedCategory(slug);
    setPage(1);
    setSearchParams(slug ? { category: slug } : {});
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setOrganicOnly(false);
    setOffersOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setSortOption('newest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg">
      <div className="flex flex-col md:flex-row gap-lg">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 bg-white rounded-2xl p-md border border-outline-variant/30 h-fit shadow-sm">
          <div className="flex justify-between items-center mb-md border-b border-outline-variant/20 pb-sm">
            <h3 className="font-headline-lg text-headline-lg font-bold text-on-surface">Filters</h3>
            <button
              onClick={handleClearFilters}
              className="text-label-sm font-label-sm text-primary hover:underline"
            >
              Clear All
            </button>
          </div>

          {/* Categories list */}
          <div className="mb-md">
            <h4 className="font-label-md text-label-md text-on-surface mb-xs font-bold">Categories</h4>
            <div className="space-y-1">
              <button
                onClick={() => handleCategorySelect('')}
                className={`w-full text-left px-sm py-xs rounded-lg text-body-md transition-colors ${
                  !selectedCategory ? 'bg-primary/10 text-primary font-semibold' : 'text-on-surface-variant hover:bg-surface-variant/20'
                }`}
              >
                All Groceries
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={`w-full text-left px-sm py-xs rounded-lg text-body-md transition-colors flex items-center justify-between ${
                    selectedCategory === cat.slug ? 'bg-primary/10 text-primary font-semibold' : 'text-on-surface-variant hover:bg-surface-variant/20'
                  }`}
                >
                  <span className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px]">{cat.icon}</span>
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <hr className="border-outline-variant/20 my-md" />

          {/* Badges Filters */}
          <div className="mb-md space-y-sm">
            <h4 className="font-label-md text-label-md text-on-surface font-bold">Preferences</h4>
            <label className="flex items-center gap-sm text-body-md text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={organicOnly}
                onChange={(e) => {
                  setOrganicOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded text-primary focus:ring-primary border-outline-variant h-4 w-4"
              />
              <span>100% Organic</span>
            </label>
            <label className="flex items-center gap-sm text-body-md text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={offersOnly}
                onChange={(e) => {
                  setOffersOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded text-primary focus:ring-primary border-outline-variant h-4 w-4"
              />
              <span>On Weekly Offer</span>
            </label>
          </div>

          <hr className="border-outline-variant/20 my-md" />

          {/* Price Range */}
          <div>
            <h4 className="font-label-md text-label-md text-on-surface mb-xs font-bold">Price Range</h4>
            <div className="flex gap-sm items-center">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full p-xs rounded-lg border border-outline-variant bg-surface focus:ring-1 focus:ring-primary text-body-md"
              />
              <span className="text-outline">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full p-xs rounded-lg border border-outline-variant bg-surface focus:ring-1 focus:ring-primary text-body-md"
              />
            </div>
          </div>
        </aside>

        {/* Product listing Canvas */}
        <div className="flex-grow">
          {organicOnly && (
            <div className="mb-md rounded-2xl overflow-hidden shadow-sm bg-gradient-to-r from-emerald-800 to-emerald-600 text-white p-md md:p-lg flex items-center justify-between border border-emerald-950/10 text-left relative group">
              <span className="material-symbols-outlined absolute right-md top-1/2 -translate-y-1/2 text-[120px] text-white/5 pointer-events-none select-none">
                eco
              </span>
              
              <div className="space-y-xs max-w-xl relative z-10">
                <span className="bg-emerald-500 text-white font-label-sm text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-bold shadow-sm">
                  100% Certified
                </span>
                <h2 className="font-headline-xl text-headline-xl font-bold leading-tight mt-1">Organic Harvest</h2>
                <p className="text-emerald-100 text-sm leading-relaxed max-w-md">
                  Fresh, pesticide-free fruits and vegetables sourced directly from local organic-certified family farms.
                </p>
              </div>
              
              <div className="hidden sm:flex flex-col items-center gap-xs relative z-10 shrink-0 bg-white/10 backdrop-blur-sm p-sm rounded-xl border border-white/20">
                <span className="material-symbols-outlined text-emerald-300 text-3xl icon-filled" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-100">USDA Organic</span>
              </div>
            </div>
          )}

          {/* Top Bar Sort options */}
          <div className="flex justify-between items-center mb-md bg-surface p-sm rounded-xl border border-outline-variant/20">
            <p className="text-body-md text-on-surface-variant">
              Showing <span className="font-semibold text-on-surface">{products.length}</span> items
            </p>
            <div className="flex items-center gap-sm">
              <label className="text-label-sm text-on-surface-variant font-medium">Sort By:</label>
              <select
                value={sortOption}
                onChange={(e) => {
                  setSortOption(e.target.value);
                  setPage(1);
                }}
                className="p-xs rounded-lg border border-outline-variant bg-surface focus:ring-1 focus:ring-primary text-body-md"
              >
                <option value="newest">New Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Products grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-surface rounded-lg p-md border border-outline-variant/10 animate-pulse h-80" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-xl text-on-surface-variant gap-sm bg-surface rounded-2xl border border-outline-variant/20">
              <span className="material-symbols-outlined text-[64px] text-outline-variant">search_off</span>
              <p className="font-body-lg">No products found matching your filters.</p>
              <button
                onClick={handleClearFilters}
                className="bg-primary text-on-primary px-md py-sm rounded-lg font-label-md hover:bg-primary/95"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md">
                {products.map((prod) => (
                  <ProductCard key={prod._id} product={prod} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-md mt-xl">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="p-xs rounded-lg border border-outline-variant hover:bg-surface-variant/20 disabled:opacity-55 flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>
                  <span className="font-label-md text-label-md text-on-surface">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    className="p-xs rounded-lg border border-outline-variant hover:bg-surface-variant/20 disabled:opacity-55 flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
