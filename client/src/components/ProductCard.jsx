import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProductCard({ product }) {
  const { addToCart } = useApp();
  const navigate = useNavigate();

  if (!product) return null;

  const isWeeklyOffer = product.isWeeklyOffer;
  const activePrice = isWeeklyOffer ? product.offerPrice : product.price;
  const normalPrice = product.price;

  return (
    <div className="bg-white rounded-lg p-md shadow-sm border border-outline-variant/20 hover:shadow-md hover:scale-[1.02] transition-all duration-300 flex flex-col group relative">
      <div className="relative h-48 rounded-lg overflow-hidden mb-md bg-surface-container-low flex items-center justify-center">
        {product.isOrganic && (
          <span className="absolute top-sm left-sm bg-primary-container text-on-primary-container font-label-sm text-label-sm px-2 py-1 rounded-full z-10 flex items-center gap-0.5">
            <span className="material-symbols-outlined text-[12px]">eco</span> Organic
          </span>
        )}
        {isWeeklyOffer && (
          <span className="absolute top-sm right-sm bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm px-2 py-1 rounded-full z-10">
            Sale
          </span>
        )}
        <img
          className="h-3/4 object-contain group-hover:scale-110 transition-transform duration-300 cursor-pointer"
          src={product.images?.[0]}
          alt={product.title}
          onClick={() => navigate(`/product/${product._id}`)}
        />
        <button
          onClick={() => addToCart(product._id, 1)}
          className="absolute bottom-sm right-sm w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-md hover:bg-on-primary-container transition-colors z-10 hover:scale-105"
        >
          <span className="material-symbols-outlined">add</span>
        </button>
      </div>
      <div className="flex flex-col flex-grow">
        <h3
          onClick={() => navigate(`/product/${product._id}`)}
          className="font-label-md text-label-md text-on-surface line-clamp-2 cursor-pointer hover:text-primary transition-colors"
        >
          {product.title}
        </h3>
        <div className="flex items-center gap-xs mb-sm mt-1">
          <span className="material-symbols-outlined text-[16px] text-[#f59e0b] icon-fill">star</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            {product.rating || '4.5'} ({product.numReviews || '0'})
          </span>
        </div>
        <div className="mt-auto flex justify-between items-center pt-sm border-t border-outline-variant/20">
          <div className="flex flex-col">
            {isWeeklyOffer && (
              <span className="font-label-sm text-label-sm text-outline line-through">
                ${normalPrice?.toFixed(2)}
              </span>
            )}
            <span className={`font-headline-lg-mobile text-headline-lg-mobile font-bold ${isWeeklyOffer ? 'text-error' : 'text-primary'}`}>
              ${activePrice?.toFixed(2)}
            </span>
          </div>
          <button
            onClick={() => navigate(`/product/${product._id}`)}
            className="font-label-md text-label-md text-primary hover:text-on-primary-container font-semibold"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
