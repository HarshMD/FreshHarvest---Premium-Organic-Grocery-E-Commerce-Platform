import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const { api, showToast } = useApp();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zipCode, setZipCode] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail.trim())) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setIsSubscribed(true);
    showToast('🎉 Subscription successful! Check your inbox for your 10% coupon.', 'success');
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/products?limit=4')
        ]);
        if (catRes.data.success) setCategories(catRes.data.data);
        if (prodRes.data.success) setFeaturedProducts(prodRes.data.data);
      } catch (err) {
        console.error('Error fetching home details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleZipSubmit = (e) => {
    e.preventDefault();
    if (zipCode.trim()) {
      navigate(`/shop?zip=${encodeURIComponent(zipCode.trim())}`);
    }
  };

  return (
    <div className="flex-grow pb-xl bg-background">
      
      {/* 1. Hero Section (Vibrant, Premium, Animated) */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50/30 to-background py-xl px-margin-mobile md:px-gutter lg:px-xl flex items-center min-h-[550px] md:min-h-[700px] border-b border-outline-variant/10">
        {/* Background Decorative Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-primary/5 rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-secondary/5 rounded-full blur-[130px] pointer-events-none" />
        
        <div className="absolute inset-0 z-0">
          <div
            className="bg-cover bg-center w-full h-full opacity-[0.08] mix-blend-overlay"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCtPqLGwm_XBBHsCnqgpM8qp_KYoaS6UMmK2e06EHL9Ct9mbKc1DMbU2zvUu_dshGrfp_aqdUSnFKVBd4h-cvZusXvYoQ5-KMZtoMjB9UFUVcUE92gmJwq4ptA1nrzEzqeZb9pDZgHBsNiy8ytaEJuikecBJUvcaJL1ns8kv4S9RiSTIeRi4dQETkb2CUGh_nZJ8L6fXkgp_fCPnxMkBlS5I6CU13cVf3-ChUhwydbBERC28ZhGAtmGnw')`
            }}
          />
        </div>

        <div className="max-w-container-max mx-auto w-full relative z-10 grid md:grid-cols-2 gap-xl items-center">
          <div className="flex flex-col gap-lg text-left">
            <div className="flex items-center gap-sm bg-primary/10 text-primary font-bold text-label-md px-sm py-xs rounded-full w-max shadow-sm animate-pulse">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              100% Organic Quality Guaranteed
            </div>
            
            <h1 className="font-display-lg text-[42px] md:text-[56px] leading-[1.1] text-on-background font-extrabold tracking-tight">
              Fresh Groceries <br />
              <span className="text-primary bg-gradient-to-r from-primary to-emerald-600 bg-clip-text text-transparent">Delivered to Your Door</span>
            </h1>
            
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg leading-relaxed">
              Experience farm-to-table freshness combined with high-tech efficiency. Shop premium produce, dairy, and pantry essentials curated for quality and speed.
            </p>
            
            <form onSubmit={handleZipSubmit} className="flex flex-col sm:flex-row gap-md mt-sm w-full">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="bg-primary hover:bg-emerald-700 text-on-primary font-bold text-label-md px-xl py-md rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-sm"
              >
                Shop Now
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
              <div className="relative w-full sm:w-72">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant z-10">location_on</span>
                <input
                  className="w-full pl-10 pr-md py-md rounded-xl border border-outline-variant bg-surface/80 backdrop-blur-sm focus:ring-2 focus:ring-primary focus:border-primary shadow-sm text-body-md h-full transition-all"
                  placeholder="Enter zip code for delivery"
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                />
              </div>
            </form>

            {/* Quick Metrics */}
            <div className="flex gap-lg mt-md border-t border-outline-variant/30 pt-md">
              <div>
                <span className="block font-bold text-headline-lg text-primary">15 Min</span>
                <span className="text-label-sm text-on-surface-variant font-medium">Average Delivery</span>
              </div>
              <div className="border-r border-outline-variant/30" />
              <div>
                <span className="block font-bold text-headline-lg text-primary">100%</span>
                <span className="text-label-sm text-on-surface-variant font-medium">Organic Sourced</span>
              </div>
              <div className="border-r border-outline-variant/30" />
              <div>
                <span className="block font-bold text-headline-lg text-primary">15k+</span>
                <span className="text-label-sm text-on-surface-variant font-medium">Happy Clients</span>
              </div>
            </div>
          </div>

          {/* Hero Bento Decorator */}
          <div className="hidden md:flex justify-end relative h-[450px]">
            <div className="absolute top-10 right-20 w-64 h-64 bg-secondary-container rounded-3xl -rotate-6 shadow-md opacity-40 transition-transform hover:rotate-0 duration-500" />
            <div className="absolute bottom-10 right-10 w-72 h-48 bg-tertiary-container/20 rounded-2xl rotate-3 shadow-md backdrop-blur-sm z-0" />
            <img
              className="relative z-10 object-contain w-[400px] drop-shadow-2xl animate-float"
              alt="Fresh organic groceries"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCIGcE-RhuBmVSXRfhP2HhBzDdLRr3HSPdzU9S6iMY6ejS2vt4nI-SDRgiS92dJ_KwTfqwVwTnqE0AIK0ksSbjA-z95N6Z2cqbOCHKSSSpc58evwgcM9J-4sBullLcbxXp-5LKUY0zc2E628FGCq1Iqb73yC6ABjN1akr3-Yggx30WLXAc9yKJ6RJfXh3HtRZmTbvduCFnJJoOJdtdmt1FrihnqhYHrSvqVW_oGpbqfHp2qI-7fzEZHvA"
            />
          </div>
        </div>
      </section>

      {/* 2. Explore Categories (Premium Bento Layout on Soft Gradient) */}
      <section className="bg-gradient-to-b from-background via-surface-container-low/40 to-background py-xl border-b border-outline-variant/10">
        <div className="max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter lg:px-xl">
          <div className="flex justify-between items-end mb-lg">
            <div>
              <h2 className="font-headline-xl text-headline-xl text-on-surface font-extrabold">Explore Categories</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Find exactly what you need, fresh and fast.</p>
            </div>
            <Link to="/shop" className="text-primary font-bold text-label-md hover:underline flex items-center gap-xs hover:gap-sm transition-all">
              View All <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
            {/* Large Fruits Feature (Bento Style) */}
            <Link
              to="/shop?category=fruits"
              className="col-span-2 row-span-2 group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 bg-surface-container h-[400px]"
            >
              <div
                className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
                style={{
                  backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDci8k4-ilwkEnymosqTYPivXg1Q9yeIL_Uf7bd-w3s8b5-z09glVGYj94AVt5_Hhwh-eCBjwyJ2P3VpAkVz3jKLkCtezgPozLjQCjLsI1LX_AmuFqlY1FLFPvFuEhUrEvKfqFQ3SzOwpp04O4XsEBnOupukgU6yH6Z7EvhAgeLUSXJdptOtw9C3-V8LGsOFZPRYsw8fM0-ms1dE14sOp9J5EknPPP_0kk8sk3mtpXD3CG39PNK-oWQrw')`
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-md left-md z-10 text-white font-bold">
                <div className="bg-primary/95 rounded-full w-12 h-12 flex items-center justify-center mb-sm backdrop-blur-sm shadow-md group-hover:rotate-12 transition-transform">
                  <span className="material-symbols-outlined text-white">eco</span>
                </div>
                <h3 className="font-headline-xl text-headline-xl font-bold">Fresh Fruits</h3>
                <p className="font-body-md text-body-md opacity-90 mt-xs font-light">Organic & Handpicked</p>
              </div>
            </Link>

            {/* Small Categories Grid (Vibrant Hover Cards) */}
            {categories
              .filter((c) => c.slug !== 'fruits')
              .slice(0, 4)
              .map((cat) => (
                <Link
                  key={cat._id}
                  to={`/shop?category=${cat.slug}`}
                  className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 bg-surface flex flex-col items-center justify-center p-md h-[190px] border border-outline-variant/30 hover:border-primary hover:bg-primary/[0.02]"
                >
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mb-sm group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 text-primary group-hover:scale-110 shadow-sm">
                    <span className="material-symbols-outlined text-[32px]">{cat.icon}</span>
                  </div>
                  <h3 className="font-label-md text-label-md text-on-surface text-center font-bold group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                </Link>
              ))}

            {/* Large Staples Feature Card */}
            <Link
              to="/shop?category=pantry-staples"
              className="col-span-2 group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 bg-surface flex items-center p-md h-[190px] border border-outline-variant/30 hover:border-primary/40"
            >
              <div className="flex-grow pl-md">
                <span className="inline-block bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-1 rounded-full mb-xs font-bold uppercase tracking-wider">
                  Trending
                </span>
                <h3 className="font-headline-lg text-headline-lg text-on-surface font-extrabold">Organic Staples</h3>
                <p className="font-body-md text-body-md text-on-surface-variant mt-xs font-medium">Healthy kitchen pantry essentials.</p>
              </div>
              <div className="w-1/3 h-full rounded-xl overflow-hidden flex-shrink-0 ml-md shadow-inner">
                <div
                  className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                  style={{
                    backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCobvV5dLL82hQZcD4WdNroHYmlhthU3nytvIIHOZQja2F-3bf0pb4bZ5qMRNlE12W0K-RH3RRuexSltflvGi0uA68-Qa1IAUUWQZ18qeuXolmt-jOtvjbTSZQW4L45iGVqz054PKPYHgV62RdVT0OPOP83U26ibrXbE9wBjFDSgsVjkPuIqPFrVUo8Zxf-Ovc3j3z7aXrRWXwM1RHoCPwSZSYPPQxIzD-TwPLyffAiBTyAq2k4LLNyQw')`
                  }}
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured Freshness (Custom Emerald Gradient Glow Panel) */}
      <section className="py-xl bg-gradient-to-br from-emerald-50/20 via-background to-teal-50/10 border-b border-outline-variant/10">
        <div className="max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter lg:px-xl">
          <div className="mb-lg">
            <h2 className="font-headline-xl text-headline-xl text-on-surface font-extrabold">Featured Freshness</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Handpicked high quality items for your daily recipe needs.</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-surface rounded-xl p-md border border-outline-variant/10 animate-pulse h-80" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter">
              {featuredProducts.map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. How it Works (Bento Step Cards - Premium Value Prop on Green Theme) */}
      <section className="bg-gradient-to-br from-primary/[0.03] via-emerald-50/20 to-primary/[0.07] py-xl border-t border-b border-primary/10">
        <div className="max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter lg:px-xl text-center">
          <div className="mb-xl">
            <h2 className="font-headline-xl text-headline-xl text-primary font-extrabold">Why FreshHarvest?</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-xs">We prioritize quality at every stage of the journey.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            <div className="bg-white rounded-2xl p-lg border border-primary/10 shadow-sm hover:shadow-md hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-md shadow-sm">
                <span className="material-symbols-outlined text-[28px]">agriculture</span>
              </div>
              <h4 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-xs">1. Organic Sourcing</h4>
              <p className="text-body-md text-on-surface-variant leading-relaxed">We work directly with certified farm cooperatives to bring you local, pesticide-free harvest.</p>
            </div>
            <div className="bg-white rounded-2xl p-lg border border-primary/10 shadow-sm hover:shadow-md hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-md shadow-sm">
                <span className="material-symbols-outlined text-[28px]">ac_unit</span>
              </div>
              <h4 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-xs">2. Cold-Chain Transport</h4>
              <p className="text-body-md text-on-surface-variant leading-relaxed">Our refrigeration fleet preserves item cellular structures, locking freshness in until delivery.</p>
            </div>
            <div className="bg-white rounded-2xl p-lg border border-primary/10 shadow-sm hover:shadow-md hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-md shadow-sm">
                <span className="material-symbols-outlined text-[28px]">local_shipping</span>
              </div>
              <h4 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-xs">3. 15-Min Delivery</h4>
              <p className="text-body-md text-on-surface-variant leading-relaxed">Couriers leave local micro-hubs immediately upon order placement, reaching your doorstep hot or cold.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Promotional Special Offer Banner */}
      <section className="py-xl bg-background">
        <div className="max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter lg:px-xl">
          <div className="relative rounded-[2rem] overflow-hidden bg-secondary shadow-lg flex flex-col md:flex-row items-center justify-between p-xl border border-primary/20">
            <div className="absolute inset-0 opacity-[0.15] z-0 mix-blend-overlay">
              <div
                className="w-full h-full bg-cover bg-center"
                style={{
                  backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBcjJtqc7HQlV0QkoUYJrbBCRoGyZMCBMQa3g7ybKqP_A0kPwc76kfXu3p-5clIwtqfkp_1gAuGTXBydr1tie0Fmny2tfVFeeQ7uB6Kor0Dbd7zqQoTJrTByUMyLZvuN5ty8PSUXnHmEFKQwxjJPaPgpo1qwXf7eFaldvnb1zinVwCPRJgD5Dz3BjcgGl5_TYR55smZ_aw-aPvHJePDGNhDbvwKCYNrl6-I5Ep9qdn-x16TvarinL6FgQ')`
                }}
              />
            </div>
            <div className="relative z-10 text-white mb-lg md:mb-0 md:w-1/2 flex flex-col items-start text-left">
              <span className="inline-block bg-white text-secondary font-bold text-label-sm px-3.5 py-1 rounded-full mb-md uppercase tracking-wider shadow-sm">
                Weekend Special
              </span>
              <h2 className="font-display-lg text-[38px] md:text-[48px] leading-tight font-extrabold mb-sm">30% Off Fresh Fruits</h2>
              <p className="font-body-lg text-body-lg opacity-90 mb-lg max-w-md leading-relaxed">
                Plus, enjoy free delivery on all orders over $50. Stock up on nature's organic sweetness.
              </p>
              <button
                onClick={() => navigate('/deals')}
                className="bg-primary-container hover:bg-[#059669] text-black font-bold text-label-md px-lg py-sm rounded-xl transition-all shadow-md hover:shadow-lg inline-flex items-center gap-sm hover:-translate-y-0.5"
              >
                Claim Offer <span className="material-symbols-outlined text-[18px]">local_offer</span>
              </button>
            </div>
            <div className="relative z-10 md:w-1/3 flex justify-center">
              <img
                className="w-full max-w-[280px] object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                alt="Citrus splash"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcWI1hXE2T_G-DVsVrnRPk6AI75lLmhc-EZk4W7A1aSJBRsEX9-5kE3mKsIx2GYlySG3dvgyeVi6JE7_loVbGLtRE4xvYmcWEwkhAz0DIsfSDlVyJSOpcobnK2UEWDBQFIGKFOixBCMa2uqYrJEuI2eVWRfGZeuKqv23acS5Xk_GhKpS1v7yicaf7kSKgOQ_gMIPfe8wYcZsKxk4dpgF6SowRaxeAarDrndXFQug2XK7iVFoREjuN09A"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Testimonials Section (Clean Cards on Soft Gradient) */}
      <section className="bg-gradient-to-b from-background via-surface-container-low/30 to-background py-xl border-b border-t border-outline-variant/10">
        <div className="max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter lg:px-xl text-center">
          <div className="mb-lg">
            <h2 className="font-headline-xl text-headline-xl text-on-surface font-extrabold">Loved by Cookers & Foodies</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Here is what our premium members have to say.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md pt-md">
            <div className="p-md bg-surface rounded-2xl border border-outline-variant/20 text-left space-y-sm shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-sm">
                <img className="w-12 h-12 rounded-full object-cover shadow-sm border border-outline-variant/20" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnMRMnkAOiDTadnzI5cc7ya9s8nSyC8o2dEIaP9EwNsJXcxWpGZ0O-FC_ao-4wQq2u0X9cyhY3yZKQ-B6gSP_cOYQAbNAFCVccg_9TaFbhUUv0wMZY_RZ5yzLp24izP23-Vvuf8d0cdujxyvmsfy8D227NBTIYh_nIMqY1mLuvPwJd2Myn0iZ5_Zg9tiVWmuuLG-CEqBCw6x4yvUOZETRKLQqVi4n6OSoNy7cfnWCcB1tRz6caAlE_AQ" alt="User avatar" />
                <div>
                  <strong className="text-label-md font-bold block">Sarah Jenkins</strong>
                  <span className="text-[11px] text-outline">San Francisco, CA</span>
                </div>
              </div>
              <div className="flex text-[#f59e0b]">
                {[1, 2, 3, 4, 5].map((s) => <span key={s} className="material-symbols-outlined text-[16px] icon-fill">star</span>)}
              </div>
              <p className="text-body-md text-on-surface-variant leading-relaxed font-medium">
                "The 15-minute delivery is actually real! My lettuce and berries arrived cold and completely crisp. Best grocery service I have ever tried."
              </p>
            </div>
            <div className="p-md bg-surface rounded-2xl border border-outline-variant/20 text-left space-y-sm shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-sm">
                <img className="w-12 h-12 rounded-full object-cover shadow-sm border border-outline-variant/20" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnMRMnkAOiDTadnzI5cc7ya9s8nSyC8o2dEIaP9EwNsJXcxWpGZ0O-FC_ao-4wQq2u0X9cyhY3yZKQ-B6gSP_cOYQAbNAFCVccg_9TaFbhUUv0wMZY_RZ5yzLp24izP23-Vvuf8d0cdujxyvmsfy8D227NBTIYh_nIMqY1mLuvPwJd2Myn0iZ5_Zg9tiVWmuuLG-CEqBCw6x4yvUOZETRKLQqVi4n6OSoNy7cfnWCcB1tRz6caAlE_AQ" alt="User avatar" />
                <div>
                  <strong className="text-label-md font-bold block">Michael Chen</strong>
                  <span className="text-[11px] text-outline">Seattle, WA</span>
                </div>
              </div>
              <div className="flex text-[#f59e0b]">
                {[1, 2, 3, 4, 5].map((s) => <span key={s} className="material-symbols-outlined text-[16px] icon-fill">star</span>)}
              </div>
              <p className="text-body-md text-on-surface-variant leading-relaxed font-medium">
                "Everything is packaged neatly. The weekly offers are a huge saver, especially on their organic chicken breast and artisan sourdough loaf."
              </p>
            </div>
            <div className="p-md bg-surface rounded-2xl border border-outline-variant/20 text-left space-y-sm shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-sm">
                <img className="w-12 h-12 rounded-full object-cover shadow-sm border border-outline-variant/20" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnMRMnkAOiDTadnzI5cc7ya9s8nSyC8o2dEIaP9EwNsJXcxWpGZ0O-FC_ao-4wQq2u0X9cyhY3yZKQ-B6gSP_cOYQAbNAFCVccg_9TaFbhUUv0wMZY_RZ5yzLp24izP23-Vvuf8d0cdujxyvmsfy8D227NBTIYh_nIMqY1mLuvPwJd2Myn0iZ5_Zg9tiVWmuuLG-CEqBCw6x4yvUOZETRKLQqVi4n6OSoNy7cfnWCcB1tRz6caAlE_AQ" alt="User avatar" />
                <div>
                  <strong className="text-label-md font-bold block">Emily Rodriguez</strong>
                  <span className="text-[11px] text-outline">Austin, TX</span>
                </div>
              </div>
              <div className="flex text-[#f59e0b]">
                {[1, 2, 3, 4, 5].map((s) => <span key={s} className="material-symbols-outlined text-[16px] icon-fill">star</span>)}
              </div>
              <p className="text-body-md text-on-surface-variant leading-relaxed font-medium">
                "Customer service is amazing. I had one bruised tomato in my delivery basket, requested a refund on the app, and got credit in 2 minutes."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Newsletter Subscription (Vibrant, Premium Gradient) */}
      <section className="py-xl max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter lg:px-xl">
        <div className="bg-gradient-to-r from-primary to-teal-800 rounded-3xl p-lg md:p-xl text-center text-white space-y-md shadow-md relative overflow-hidden border border-emerald-500/20">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent pointer-events-none" />
          <h2 className="font-display-lg text-display-lg font-extrabold">Never Miss a Fresh Harvest</h2>
          <p className="text-body-lg opacity-90 max-w-md mx-auto leading-relaxed">
            Subscribe to our weekly newsletter to receive promo coupons, organic recipes, and seasonal offer alerts.
          </p>
          {!isSubscribed ? (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-sm max-w-md mx-auto pt-sm">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-grow p-sm rounded-xl border border-transparent bg-white/10 backdrop-blur-md focus:bg-white/20 focus:outline-none placeholder-white/60 text-white text-body-md"
              />
              <button 
                type="submit"
                className="bg-white hover:bg-emerald-50 text-primary font-bold text-label-md px-lg py-sm rounded-xl transition-all shadow-sm"
              >
                Subscribe
              </button>
            </form>
          ) : (
            <div className="animate-fade-in py-sm space-y-sm text-center">
              <span className="material-symbols-outlined text-[48px] text-emerald-300 animate-bounce">check_circle</span>
              <h3 className="font-headline-lg text-headline-lg font-bold text-white">Thank You for Subscribing!</h3>
              <p className="text-body-md text-emerald-100 max-w-sm mx-auto">We've sent a <strong>10% OFF discount coupon</strong> to your email. Welcome to the FreshHarvest family!</p>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
