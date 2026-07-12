import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

export default function SearchResults() {
  const { api } = useApp();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) {
        setProducts([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get(`/products?search=${encodeURIComponent(query.trim())}`);
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [query]);

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg">
      <div className="mb-lg border-b border-outline-variant/30 pb-sm">
        <h2 className="font-headline-xl text-headline-xl text-on-surface font-bold">
          Search Results
        </h2>
        <p className="text-body-md text-on-surface-variant mt-1">
          Showing matching products for: <span className="font-bold text-primary">"{query}"</span>
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-surface rounded-lg p-md border border-outline-variant/10 animate-pulse h-80" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-xl text-on-surface-variant gap-sm bg-surface rounded-2xl border border-outline-variant/20">
          <span className="material-symbols-outlined text-[64px] text-outline-variant">search_off</span>
          <p className="font-body-lg">No groceries found matching your search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter">
          {products.map((prod) => (
            <ProductCard key={prod._id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
}
