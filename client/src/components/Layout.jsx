import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Layout({ children }) {
  const {
    user,
    cart,
    logout,
    login,
    register,
    message,
    updateCartItemQuantity,
    removeFromCart,
    getSubtotal,
    getTax,
    getDeliveryCharge,
    getFinalTotal
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMobileSearchOpen(false);
  }, [location.pathname]);

  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    let success = false;
    if (isRegisterMode) {
      success = await register(name, email, password);
    } else {
      success = await login(email, password);
    }

    if (success) {
      setIsAuthOpen(false);
      setEmail('');
      setPassword('');
      setName('');
    } else {
      setAuthError('Authentication failed. Please check credentials.');
    }
  };

  const cartItemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col min-h-screen bg-background text-on-background">
      {/* Toast Notification */}
      {message && (
        <div className={`fixed bottom-md right-md z-[100] px-md py-sm rounded-lg shadow-lg text-white font-medium flex items-center gap-2 animate-bounce ${
          message.type === 'error' ? 'bg-error' : 'bg-primary'
        }`}>
          <span className="material-symbols-outlined">
            {message.type === 'error' ? 'error' : 'check_circle'}
          </span>
          {message.text}
        </div>
      )}

      {/* TopNavBar */}
      <header className="bg-white/95 backdrop-blur-md shadow-sm sticky top-0 z-40 border-b border-outline-variant/15 transition-all duration-300">
        <div className="flex justify-between items-center w-full px-margin-mobile md:px-gutter lg:px-xl py-sm md:py-md max-w-container-max mx-auto">
          {/* Logo with Green Leaf Icon */}
          <Link to="/" className="flex items-center gap-xs group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-on-primary group-hover:scale-105 transition-transform duration-300 shadow-sm">
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
            </div>
            <span className="font-headline-xl text-headline-xl text-primary tracking-tight font-extrabold group-hover:text-emerald-700 transition-colors">
              FreshHarvest
            </span>
          </Link>
          
          {/* Premium Navigation Pills */}
          <nav className="hidden md:flex gap-xs items-center">
            {[
              { to: '/shop', label: 'Groceries' },
              { to: '/shop?organic=true', label: 'Organic' },
              { to: '/deals', label: 'Deals' },
              { to: '/help', label: 'Help Center' }
            ].map((link) => {
              const isActive = link.to.includes('organic=true') 
                ? location.search.includes('organic=true')
                : location.pathname === link.to && !location.search.includes('organic=true');
                
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-label-md font-label-md px-md py-sm rounded-full transition-all duration-200 hover:scale-[1.03] ${
                    isActive 
                      ? 'bg-primary text-on-primary font-bold shadow-sm' 
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-sm sm:gap-md">
            {/* Focus-expanding Search Bar */}
            <form onSubmit={handleSearchSubmit} className="relative hidden lg:block group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant z-10 transition-colors group-focus-within:text-primary">
                search
              </span>
              <input
                className="pl-10 pr-md py-sm rounded-full border border-outline-variant bg-surface-container-lowest focus:bg-white focus:ring-2 focus:ring-primary focus:border-primary w-52 focus:w-72 shadow-sm text-body-md transition-all duration-300 outline-none text-on-surface"
                placeholder="Search groceries..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            {/* Mobile Search Toggle Icon */}
            <button
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="sm:hidden flex items-center justify-center p-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined">{isMobileSearchOpen ? 'close' : 'search'}</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center relative p-sm text-on-surface-variant hover:text-primary w-10 h-10 rounded-full hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined">shopping_cart</span>
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-error text-on-error text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none shadow animate-pulse">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Profile Menu user initial capsules */}
            {user ? (
              <div className="flex items-center gap-sm">
                <Link 
                  to="/profile" 
                  className="flex items-center gap-xs bg-surface-container-low border border-outline-variant/30 px-sm py-1.5 rounded-full hover:bg-primary/5 hover:border-primary/30 transition-all group"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-label-sm font-bold border border-primary/20">
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <span className="hidden xl:block text-label-sm font-bold text-on-surface group-hover:text-primary transition-colors">
                    {user.name?.split(' ')[0] || 'Account'}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="hidden md:block text-label-sm font-label-sm text-on-surface-variant hover:text-error transition-colors px-2 py-1 rounded-md hover:bg-error/5"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setIsRegisterMode(false);
                  setIsAuthOpen(true);
                }}
                className="bg-primary hover:bg-emerald-700 text-on-primary font-bold text-label-sm px-md sm:px-xl py-sm rounded-full shadow-sm hover:shadow-md active:scale-95 transition-all"
              >
                Login
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Dropdown Bar */}
        {isMobileSearchOpen && (
          <div className="sm:hidden bg-white border-t border-b border-outline-variant/15 p-sm animate-fade-in">
            <form onSubmit={handleSearchSubmit} className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant z-10">search</span>
              <input
                className="pl-10 pr-md py-xs rounded-full border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary w-full shadow-sm text-body-md text-on-surface"
                placeholder="Search groceries..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </form>
          </div>
        )}
      </header>

      {/* Main Content Area (padded on mobile to prevent overlapping bottom nav) */}
      <main className="flex-grow flex flex-col pb-[68px] md:pb-0">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (app-like layout matching Stitch mobile screens) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-outline-variant/20 px-sm py-2 flex justify-around items-center shadow-lg md:hidden pb-safe">
        <Link 
          to="/" 
          className={`flex flex-col items-center gap-0.5 text-center transition-all ${
            location.pathname === '/' ? 'text-primary font-bold scale-105' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: location.pathname === '/' ? "'FILL' 1" : "'FILL' 0" }}>home</span>
          <span className="text-[10px] tracking-wider uppercase font-semibold">Home</span>
        </Link>
        <Link 
          to="/shop" 
          className={`flex flex-col items-center gap-0.5 text-center transition-all ${
            location.pathname === '/shop' && !location.search.includes('organic=true') ? 'text-primary font-bold scale-105' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: location.pathname === '/shop' && !location.search.includes('organic=true') ? "'FILL' 1" : "'FILL' 0" }}>store</span>
          <span className="text-[10px] tracking-wider uppercase font-semibold">Shop</span>
        </Link>
        <Link 
          to="/shop?organic=true" 
          className={`flex flex-col items-center gap-0.5 text-center transition-all ${
            location.search.includes('organic=true') ? 'text-primary font-bold scale-105' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: location.search.includes('organic=true') ? "'FILL' 1" : "'FILL' 0" }}>eco</span>
          <span className="text-[10px] tracking-wider uppercase font-semibold">Organic</span>
        </Link>
        <Link 
          to="/deals" 
          className={`flex flex-col items-center gap-0.5 text-center transition-all ${
            location.pathname === '/deals' ? 'text-primary font-bold scale-105' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: location.pathname === '/deals' ? "'FILL' 1" : "'FILL' 0" }}>local_offer</span>
          <span className="text-[10px] tracking-wider uppercase font-semibold">Deals</span>
        </Link>
        <Link 
          to="/profile" 
          className={`flex flex-col items-center gap-0.5 text-center transition-all ${
            location.pathname === '/profile' ? 'text-primary font-bold scale-105' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: location.pathname === '/profile' ? "'FILL' 1" : "'FILL' 0" }}>person</span>
          <span className="text-[10px] tracking-wider uppercase font-semibold">Profile</span>
        </Link>
      </nav>

      {/* Footer */}
      <footer className="bg-surface-container-lowest text-primary font-label-sm text-label-sm w-full mt-xl border-t border-outline-variant pb-[72px] md:pb-0">
        <div className="max-w-container-max mx-auto px-xl py-lg flex flex-col md:flex-row justify-between items-center gap-md">
          <Link to="/" className="font-headline-lg text-headline-lg text-primary font-bold">
            FreshHarvest
          </Link>
          <div className="flex gap-lg items-center">
            <Link to="/help" className="text-on-surface-variant hover:text-primary transition-colors">FAQs</Link>
            <Link to="/shop" className="text-on-surface-variant hover:text-primary transition-colors">Shop</Link>
            <Link to="/profile" className="text-on-surface-variant hover:text-primary transition-colors">My Account</Link>
          </div>
          <div className="text-on-surface-variant">
            © 2026 FreshHarvest Premium. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Cart Slider Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/50 transition-opacity" onClick={() => setIsCartOpen(false)} />
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <div className="pointer-events-auto w-screen max-w-md">
              <div className="flex h-full flex-col bg-surface shadow-2xl">
                <div className="flex items-center justify-between px-md py-md border-b border-outline-variant/30">
                  <h2 className="text-headline-lg font-bold text-on-surface flex items-center gap-sm">
                    <span className="material-symbols-outlined">shopping_cart</span> Your Cart
                  </h2>
                  <button onClick={() => setIsCartOpen(false)} className="p-xs text-on-surface-variant hover:text-on-surface">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-md space-y-md">
                  {cart.items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-on-surface-variant gap-sm">
                      <span className="material-symbols-outlined text-[64px] text-outline-variant">shopping_cart_off</span>
                      <p className="font-body-lg">Your shopping cart is empty</p>
                      <button
                        onClick={() => {
                          setIsCartOpen(false);
                          navigate('/shop');
                        }}
                        className="bg-primary hover:bg-primary/95 text-on-primary px-md py-sm rounded-lg mt-sm font-label-md"
                      >
                        Shop Groceries
                      </button>
                    </div>
                  ) : (
                    cart.items.map((item) => {
                      const prod = item.product;
                      if (!prod) return null;
                      const activePrice = prod.isWeeklyOffer ? prod.offerPrice : prod.price;
                      return (
                        <div key={item._id} className="flex gap-md bg-surface-container-low p-sm rounded-xl border border-outline-variant/20">
                          <img src={prod.images?.[0]} alt={prod.title} className="w-20 h-20 object-contain bg-surface rounded-lg" />
                          <div className="flex-grow flex flex-col justify-between">
                            <div>
                              <h4 className="font-label-md text-on-surface line-clamp-1">{prod.title}</h4>
                              <p className="text-label-sm text-primary font-bold mt-xs">${activePrice?.toFixed(2)} / {prod.unit}</p>
                            </div>
                            <div className="flex justify-between items-center mt-sm">
                              <div className="flex items-center bg-surface-container rounded-md p-0.5">
                                <button
                                  onClick={() => updateCartItemQuantity(prod._id, item.quantity - 1)}
                                  className="w-6 h-6 flex items-center justify-center hover:bg-surface-variant rounded text-on-surface"
                                >
                                  <span className="material-symbols-outlined text-[16px]">remove</span>
                                </button>
                                <span className="w-8 text-center text-label-sm font-bold text-on-surface">{item.quantity}</span>
                                <button
                                  onClick={() => updateCartItemQuantity(prod._id, item.quantity + 1)}
                                  className="w-6 h-6 flex items-center justify-center hover:bg-surface-variant rounded text-on-surface"
                                >
                                  <span className="material-symbols-outlined text-[16px]">add</span>
                                </button>
                              </div>
                              <button onClick={() => removeFromCart(prod._id)} className="text-error hover:text-red-700">
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {cart.items.length > 0 && (
                  <div className="border-t border-outline-variant/30 p-md bg-surface-container-lowest">
                    <div className="space-y-sm font-label-md">
                      <div className="flex justify-between text-on-surface-variant">
                        <span>Subtotal</span>
                        <span>${getSubtotal().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-on-surface-variant">
                        <span>Taxes (8%)</span>
                        <span>${getTax().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-on-surface-variant">
                        <span>Delivery</span>
                        <span>{getDeliveryCharge() === 0 ? 'Free' : `$${getDeliveryCharge().toFixed(2)}`}</span>
                      </div>
                      <div className="flex justify-between text-headline-lg text-primary font-bold pt-sm border-t border-outline-variant/20">
                        <span>Total</span>
                        <span>${getFinalTotal().toFixed(2)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        navigate('/checkout');
                      }}
                      className="w-full bg-primary hover:bg-primary/95 text-on-primary py-md rounded-xl mt-md font-bold text-label-md flex items-center justify-center gap-sm shadow-md"
                    >
                      Proceed to Checkout <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Authentication Modal (Login / Register) */}
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-md bg-black/60 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-outline-variant/20">
            <div className="flex justify-between items-center p-md border-b border-outline-variant/30 bg-surface-container-low">
              <h3 className="text-headline-lg font-bold text-primary">
                {isRegisterMode ? 'Create Account' : 'Welcome Back'}
              </h3>
              <button onClick={() => setIsAuthOpen(false)} className="p-xs text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleAuthSubmit} className="p-md space-y-md">
              {authError && (
                <div className="bg-error-container text-on-error-container p-sm rounded-lg text-label-sm font-medium flex items-center gap-sm">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  {authError}
                </div>
              )}

              {isRegisterMode && (
                <div className="flex flex-col gap-xs">
                  <label className="text-label-sm font-medium text-on-surface-variant">Full Name</label>
                  <input
                    required
                    type="text"
                    className="p-sm rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary text-body-md"
                    placeholder="Enter name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-medium text-on-surface-variant">Email Address</label>
                <input
                  required
                  type="email"
                  className="p-sm rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary text-body-md"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-medium text-on-surface-variant">Password</label>
                <input
                  required
                  type="password"
                  className="p-sm rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary text-body-md"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary/95 text-on-primary py-sm rounded-lg font-bold text-label-md shadow-sm transition-all"
              >
                {isRegisterMode ? 'Sign Up' : 'Sign In'}
              </button>

              {!isRegisterMode && (
                <div 
                  onClick={() => {
                    setEmail('user@freshharvest.com');
                    setPassword('password123');
                  }}
                  className="bg-primary/[0.05] border border-primary/15 rounded-xl p-sm text-center mt-md cursor-pointer hover:bg-primary/[0.08] transition-all select-none"
                  title="Click to auto-fill demo credentials"
                >
                  <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider block mb-xs">
                    Demo Credentials (Click to Autofill)
                  </span>
                  <div className="text-body-sm text-on-surface-variant space-y-0.5">
                    <p>Email: <strong className="text-on-surface font-semibold">user@freshharvest.com</strong></p>
                    <p>Password: <strong className="text-on-surface font-semibold">password123</strong></p>
                  </div>
                </div>
              )}

              <div className="text-center pt-sm">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setAuthError('');
                  }}
                  className="text-label-md text-primary font-bold hover:underline"
                >
                  {isRegisterMode ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
