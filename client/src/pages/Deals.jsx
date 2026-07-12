import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

export default function Deals() {
  const { api, addToCart, showToast } = useApp();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 8, minutes: 45, seconds: 12 });

  useEffect(() => {
    const fetchDeals = async () => {
      setLoading(true);
      try {
        const res = await api.get('/products?offers=true');
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  // Countdown timer countdown loop
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        } else {
          clearInterval(timer);
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (val) => (val < 10 ? `0${val}` : val);

  // Database wiring mapping helper
  const findProduct = (keyword) => {
    if (!products.length) return null;
    return products.find(p => p.title.toLowerCase().includes(keyword.toLowerCase()));
  };

  const handleAddToCart = (keyword, fallbackName) => {
    const product = findProduct(keyword);
    if (product) {
      addToCart(product._id, 1);
    } else {
      // If not loaded yet or missing, show toast simulation
      showToast(`Added ${fallbackName} to cart (simulation)`, 'success');
    }
  };

  const handleNavigateToProduct = (keyword) => {
    const product = findProduct(keyword);
    if (product) {
      navigate(`/product/${product._id}`);
    } else {
      navigate('/shop');
    }
  };

  // Find specific products from database list for custom UI cards
  const strawberryProduct = findProduct('strawberry');
  const lemonProduct = findProduct('lemon');
  const sourdoughProduct = findProduct('sourdough') || findProduct('bread');
  const eggsProduct = findProduct('egg');
  const potatoProduct = findProduct('potato');
  const springMixProduct = findProduct('spinach') || findProduct('organic');

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex flex-col gap-xl">
      
      {/* 1. Hero Specials Banner */}
      <section className="w-full relative rounded-2xl overflow-hidden shadow-sm bg-surface-container-high h-[340px] md:h-[400px] flex items-center border border-outline-variant/15">
        <div 
          className="absolute inset-0 bg-cover bg-center w-full h-full opacity-35 mix-blend-multiply" 
          style={{
            backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDxiy9F3dsAYQRF_pJY_t8Y8KU3T16BXD5Gnjzb-3J8ybUALgj7dUu0Z787hcMU-hmTTkYch-bfgOXZov0bVvqAF5c_xszjS6bxR8ONARqoWOzDfDEp3CAeDwa6sYZWk1AoBzt9-HjtaCcls7uKURZxti_ZO7kUPbNZnhicb88-SOiERaVKErE2OdFe6qqxw4qMFvADacsXmIaJp0C6imLSqlwAccU_nI_o9oHMGfk4o_tpkqyrWPf6Aw')"
          }}
        />
        <div className="relative z-10 p-md md:p-xl flex flex-col gap-md max-w-2xl text-left">
          <span className="bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm px-3 py-1 rounded-full w-max uppercase tracking-widest font-bold">
            Limited Time Only
          </span>
          <h1 className="font-display-lg text-[32px] md:text-display-lg text-on-surface font-extrabold leading-tight">Weekly Specials</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md">
            Stock up on farm-fresh goodness with up to <strong className="text-tertiary font-bold">40% Off</strong> our premium selections.
          </p>
          <button 
            onClick={() => navigate('/shop')}
            className="bg-primary hover:bg-emerald-700 text-on-primary px-lg py-sm rounded-lg font-label-md text-label-md w-max shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-xs font-bold"
          >
            Shop Now <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </section>

      {/* 2. Deal of the Day (Bento style) */}
      <section className="flex flex-col gap-md">
        <div className="flex justify-between items-end border-b border-outline-variant/15 pb-xs">
          <h2 className="font-headline-xl text-headline-xl text-on-surface font-bold text-left">Deal of the Day</h2>
          <div className="flex items-center gap-sm bg-error-container text-on-error-container px-3 py-1.5 rounded-lg shadow-sm">
            <span className="material-symbols-outlined text-[20px]">timer</span>
            <span className="font-label-md text-label-md font-bold tracking-wider">
              {formatTime(timeLeft.hours)}:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {/* Main Featured Deal (2-column card) */}
          <article className="col-span-1 md:col-span-2 bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden flex flex-col md:flex-row group hover:shadow-md transition-shadow text-left">
            <div 
              onClick={() => handleNavigateToProduct('strawberry')}
              className="w-full md:w-1/2 h-[250px] md:h-auto relative overflow-hidden bg-surface-container-low cursor-pointer"
            >
              <img 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                alt="Organic Strawberries"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBpQZ2iniOFVsP8P4eb1AneFxiNkxYPHkvTPnx_6ED0j0oLplJHFL1Atjk5xyBSqADMnKsiXX8mtWV4VNsAwm3rbKW2xwEzwng2GHNI2M0KzdECtKpkfnVfvGr_CVPvErJqHMofb5CWYlWZG93O3dekH2ATGeZNn9MuytMUIp5hG0xGhsREFMojkI4QQ7EJPMO1-mXts1_EQ7sfJMiqm-k5NBiWuIF1NskTcSxTw3UDM6t8XppGpW8xVA"
              />
              <div className="absolute top-sm left-sm bg-tertiary text-on-tertiary font-label-sm text-label-sm px-3 py-1 rounded-full font-bold">
                50% OFF
              </div>
            </div>
            <div className="p-md flex flex-col justify-between w-full md:w-1/2">
              <div className="flex flex-col gap-xs">
                <div className="flex items-center gap-xs text-on-surface-variant font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[16px] text-[#f59e0b] icon-fill">star</span>
                  4.9 (128 reviews)
                </div>
                <h3 
                  onClick={() => handleNavigateToProduct('strawberry')}
                  className="font-headline-lg text-headline-lg text-on-surface font-bold hover:text-primary transition-colors cursor-pointer"
                >
                  Organic Driscoll's Strawberries
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Sweet, juicy, and freshly picked. Perfect for snacking, baking, or blending into your morning smoothie.
                </p>
              </div>
              <div className="flex items-end justify-between mt-md">
                <div>
                  <span className="font-body-md text-body-md text-on-surface-variant line-through block">$7.99</span>
                  <span className="font-headline-xl text-headline-xl text-tertiary font-bold">
                    $3.99 <span className="text-label-sm font-label-sm text-on-surface-variant font-normal">/ lb</span>
                  </span>
                </div>
                <button 
                  onClick={() => handleAddToCart('strawberry', "Driscoll's Strawberries")}
                  aria-label="Add to cart" 
                  className="bg-primary hover:bg-emerald-700 text-on-primary p-3 rounded-lg shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
                >
                  <span className="material-symbols-outlined">add_shopping_cart</span>
                </button>
              </div>
            </div>
          </article>

          {/* Secondary Deal (1-column card) */}
          <article className="col-span-1 bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden flex flex-col group hover:shadow-md transition-shadow text-left">
            <div 
              onClick={() => handleNavigateToProduct('lemon')}
              className="w-full h-[200px] relative overflow-hidden bg-surface-container-low cursor-pointer"
            >
              <img 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                alt="Meyer Lemons"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDZBbCUCX39L0vVDmLkbSwxsVa95-6zmcySs5-LToaC1wSlbZLy-3g2Ucu47lI7rY9Xq2UqTl6-R_UM2AfgGxwVfU8LQB8ffPvn1RnFuo5vT6EVXyceIfXSgEzNg8F-Z4RplGgaU4PNEyejIElKkQwkozcIafDrdqa_mN1FGAEPC50b88-heAu8d4tBPMK7lmPr73lBDn9A0JXuR0s3YCuVRuBZgs6rCSYKzQ4bvtVsSr1jQoxR8vhXgA"
              />
              <div className="absolute top-sm left-sm bg-tertiary text-on-tertiary font-label-sm text-label-sm px-3 py-1 rounded-full font-bold">
                SAVE $2
              </div>
            </div>
            <div className="p-md flex flex-col justify-between flex-grow">
              <div className="flex flex-col gap-xs">
                <h3 
                  onClick={() => handleNavigateToProduct('lemon')}
                  className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold hover:text-primary transition-colors cursor-pointer"
                >
                  Meyer Lemons
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">Bag of 5. Zesty and aromatic.</p>
              </div>
              <div className="flex items-end justify-between mt-md">
                <div>
                  <span className="font-body-md text-body-md text-on-surface-variant line-through block">$5.99</span>
                  <span className="font-headline-lg text-headline-lg text-tertiary font-bold">$3.99</span>
                </div>
                <button 
                  onClick={() => handleAddToCart('lemon', 'Meyer Lemons')}
                  className="bg-primary hover:bg-emerald-700 text-on-primary p-3 rounded-lg shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <hr className="border-outline-variant/20 my-md" />

      {/* 3. Buy 1 Get 1 Free & Bulk Savings Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter text-left">
        
        {/* BOGO Section */}
        <div className="flex flex-col gap-md">
          <div className="flex items-center gap-sm">
            <span className="bg-secondary-container text-on-secondary-container p-2 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">filter_2</span>
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">Buy 1 Get 1 Free</h2>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            {/* Artisan Sourdough */}
            <article className="bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden group">
              <div 
                onClick={() => handleNavigateToProduct('sourdough')}
                className="h-32 w-full bg-surface-container relative overflow-hidden cursor-pointer"
              >
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                  alt="Artisan Sourdough"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB3diTj80tdXxqONPPqx-8Ch2BVxg4GCsbGtCYi6kPVopUywouRHT1pmy1RFbQyXdSj1dtTop4-Tg2mYCgIN1fHVAAQHLESw1uSoUFa7WAwydjNLRANy8yCYGGP53pMx1Sl-SMohs0dSs7wnP98wJsHuKLUzDMtvJWJhJO4tod6qyw3MwoZSi5c7vwjmpMNihcabjN-XVbIlCcj6cw8ROh_NXYmks-IwXETb0vVa9-a9YuaUzEva8unkQ"
                />
                <div className="absolute bottom-xs right-xs bg-white/90 backdrop-blur-sm text-primary font-label-sm text-label-sm px-2 py-0.5 rounded shadow-sm font-bold">
                  BOGO
                </div>
              </div>
              <div className="p-sm flex flex-col gap-xs">
                <h4 onClick={() => handleNavigateToProduct('sourdough')} className="font-label-md text-label-md text-on-surface line-clamp-1 hover:text-primary transition-colors cursor-pointer font-bold">Artisan Sourdough</h4>
                <div className="flex justify-between items-center mt-xs">
                  <span className="font-body-md text-body-md text-on-surface font-bold">$6.49</span>
                  <button 
                    onClick={() => handleAddToCart('sourdough', 'Artisan Sourdough')}
                    className="text-primary hover:text-emerald-700 p-1 rounded-full transition-colors flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[24px]">add_circle</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Free Range Eggs */}
            <article className="bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden group">
              <div 
                onClick={() => handleNavigateToProduct('egg')}
                className="h-32 w-full bg-surface-container relative overflow-hidden cursor-pointer"
              >
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                  alt="Free Range Eggs"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAssIVzLtfGgYqVOS-jCC5O3eNBUrzWfgdavv6RKtSg-n92IWxZ5YvpHCfV-qw7Wem1voZNknRnvogpDM8otaV7UmOpPmkPzn72dJRJKa1eEzN9BYp6EtDpkLKnFSGtJvNW0RBqm3LCXivXyNTKsdRrql7Bnk7khQfWUXTqI3RyHiUexyp0Ya1dLr3sEW3w99qcXdPe-mnLcx4CrkoyI3LM0HFav2ODbSZD4PkN9chlHvmKw9Gzo_C0rg"
                />
                <div className="absolute bottom-xs right-xs bg-white/90 backdrop-blur-sm text-primary font-label-sm text-label-sm px-2 py-0.5 rounded shadow-sm font-bold">
                  BOGO
                </div>
              </div>
              <div className="p-sm flex flex-col gap-xs">
                <h4 onClick={() => handleNavigateToProduct('egg')} className="font-label-md text-label-md text-on-surface line-clamp-1 hover:text-primary transition-colors cursor-pointer font-bold">Free Range Eggs (Dozen)</h4>
                <div className="flex justify-between items-center mt-xs">
                  <span className="font-body-md text-body-md text-on-surface font-bold">$5.99</span>
                  <button 
                    onClick={() => handleAddToCart('egg', 'Free Range Eggs')}
                    className="text-primary hover:text-emerald-700 p-1 rounded-full transition-colors flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[24px]">add_circle</span>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Bulk Savings Section */}
        <div className="flex flex-col gap-md">
          <div className="flex items-center gap-sm">
            <span className="bg-primary-container text-on-primary-container p-2 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">inventory_2</span>
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">Bulk Savings</h2>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            {/* Russet Potatoes */}
            <article className="bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden group">
              <div 
                onClick={() => handleNavigateToProduct('potato')}
                className="h-32 w-full bg-surface-container relative overflow-hidden cursor-pointer"
              >
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                  alt="Russet Potatoes"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhTKLRUkzFYYFs5qS1pyIKA7vZXoqP4H_OpD-IL49r5b-Ym-i3o0MtQBuJy-Dv5cYcxKd5c1WZd4fTdLIduy2Z9feiGFf7lj2fVw0UabVh-uyGGN8ivV1Gk6_eyzi9ISfsqXq0z3fEGm-W8V0wrDHCRajOhKBPMhW8g5wp7_WBGeGUcvOdkSMaBaQxBWJidChArz3bRzi9CrPrFzaAYU3kTmsGDrsbZVne3d1wvve6KOb53aqJBZYirg"
                />
                <div className="absolute top-xs left-xs bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm px-2 py-0.5 rounded shadow-sm font-bold text-[9px] uppercase tracking-wider">
                  Bulk Price
                </div>
              </div>
              <div className="p-sm flex flex-col gap-xs">
                <h4 onClick={() => handleNavigateToProduct('potato')} className="font-label-md text-label-md text-on-surface line-clamp-1 hover:text-primary transition-colors cursor-pointer font-bold">Russet Potatoes 10lb</h4>
                <div className="flex justify-between items-center mt-xs">
                  <span className="font-body-md text-body-md text-on-surface font-bold">$8.99</span>
                  <button 
                    onClick={() => handleAddToCart('potato', 'Russet Potatoes')}
                    className="text-primary hover:text-emerald-700 p-1 rounded-full transition-colors flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[24px]">add_circle</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Organic Spring Mix */}
            <article className="bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden group">
              <div 
                onClick={() => handleNavigateToProduct('spinach')}
                className="h-32 w-full bg-surface-container relative overflow-hidden cursor-pointer"
              >
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                  alt="Organic Spring Mix"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuC-ssWu840GCel8gCNnvLjMPq8UDSo1CQCD01tvsD4zsD8KgVlDFkJm82z8boVFfhPDEnezwIF60-ZgOg95MVkV4AAwVP9s-NmDqo7oRUCCBvXUbZ8rhbFtEEMK9CrhOGnmYPGB6-3a0MkY_QjnKIUjnV2i94DIvVs1FSclxVrVN-aH0xeWjV2sYDewCb5E0RRfXOT51e-Ze1W69B-Y2eW2wRg2ZY0G2MiwZfpouNPrclM8w3_ONZlYnA"
                />
                <div className="absolute top-xs left-xs bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm px-2 py-0.5 rounded shadow-sm font-bold text-[9px] uppercase tracking-wider">
                  Bulk Price
                </div>
              </div>
              <div className="p-sm flex flex-col gap-xs">
                <h4 onClick={() => handleNavigateToProduct('spinach')} className="font-label-md text-label-md text-on-surface line-clamp-1 hover:text-primary transition-colors cursor-pointer font-bold">Organic Spring Mix 1lb</h4>
                <div className="flex justify-between items-center mt-xs">
                  <span className="font-body-md text-body-md text-on-surface font-bold">$6.99</span>
                  <button 
                    onClick={() => handleAddToCart('spinach', 'Organic Spring Mix')}
                    className="text-primary hover:text-emerald-700 p-1 rounded-full transition-colors flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[24px]">add_circle</span>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

      </section>

      {/* 4. Other Weekly Offers List */}
      <section className="flex flex-col gap-md text-left">
        <h2 className="font-headline-xl text-headline-xl text-on-surface font-bold border-b border-outline-variant/15 pb-xs">
          More Weekly Offers
        </h2>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg p-md border border-outline-variant/10 animate-pulse h-80 shadow-sm" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-on-surface-variant text-center py-lg font-medium">No additional offers available at this moment.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter">
            {products.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
