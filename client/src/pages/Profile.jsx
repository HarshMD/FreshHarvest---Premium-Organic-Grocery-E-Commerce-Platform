import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Profile() {
  const {
    user,
    token,
    logout,
    addAddress,
    deleteAddress,
    addPaymentMethod,
    deletePaymentMethod,
    updateProfile,
    api,
    showToast
  } = useApp();

  const navigate = useNavigate();

  // Active Profile Section Tab: 'profile' | 'orders' | 'addresses' | 'payments'
  const [activeTab, setActiveTab] = useState('profile');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Profile Form States
  const [fullName, setFullName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Address Inputs State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });

  // Payment Inputs State
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [newPay, setNewPay] = useState({
    cardHolder: '',
    cardNumber: '',
    expiryDate: '',
  });

  // Populate profile fields when user loads
  useEffect(() => {
    if (user) {
      setFullName(user.name || '');
      setEmailAddress(user.email || '');
      setPhoneNumber(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrderHistory();
    }
  }, [activeTab]);

  // Redirect if unauthenticated (Placed after hook declarations to follow Rules of Hooks)
  if (!token) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex flex-col items-center justify-center gap-md">
        <span className="material-symbols-outlined text-[64px] text-outline-variant">lock</span>
        <h2 className="text-headline-lg font-bold">Please Log In</h2>
        <p className="text-on-surface-variant">Log in to view and manage your profile details.</p>
      </div>
    );
  }

  const fetchOrderHistory = async () => {
    setLoadingOrders(true);
    try {
      const res = await api.get('/orders');
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    const success = await updateProfile({
      name: fullName,
      email: emailAddress,
      phone: phoneNumber
    });
    setSavingProfile(false);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    const success = await addAddress(newAddr);
    if (success) {
      setIsAddingAddress(false);
      setNewAddr({ name: '', phone: '', street: '', city: '', state: '', zipCode: '' });
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const paymentPayload = {
      cardType: 'Visa',
      cardHolder: newPay.cardHolder,
      last4: newPay.cardNumber.slice(-4),
      expiryDate: newPay.expiryDate,
    };
    const success = await addPaymentMethod(paymentPayload);
    if (success) {
      setIsAddingPayment(false);
      setNewPay({ cardHolder: '', cardNumber: '', expiryDate: '' });
    }
  };

  const handlePhotoUploadMock = () => {
    showToast('Photo uploading simulation triggered successfully!', 'success');
  };

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-xl py-lg">
      {/* Profile Header */}
      <div className="mb-lg border-b border-outline-variant/30 pb-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-md">
        <div>
          <h2 className="font-headline-xl text-headline-xl text-on-surface font-bold">My Account</h2>
          <p className="text-body-md text-on-surface-variant mt-1">
            Logged in as: <strong className="text-primary">{user?.name}</strong> ({user?.email})
          </p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="bg-error/10 hover:bg-error hover:text-white border border-error text-error font-label-md text-label-md px-md py-sm rounded-lg transition-all"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-col gap-2 font-label-md text-label-md bg-white p-md rounded-xl shadow-[0_2px_4px_rgba(6,78,59,0.05)] border border-surface-container-high">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-surface-container-high transition-all text-left ${
                activeTab === 'profile'
                  ? 'bg-secondary-container text-on-secondary-container font-bold shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${activeTab === 'profile' ? 1 : 0}` }}>person</span>
              Profile
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-surface-container-high transition-all text-left ${
                activeTab === 'orders'
                  ? 'bg-secondary-container text-on-secondary-container font-bold shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${activeTab === 'orders' ? 1 : 0}` }}>local_mall</span>
              Orders
            </button>
            <button
              onClick={() => setActiveTab('addresses')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-surface-container-high transition-all text-left ${
                activeTab === 'addresses'
                  ? 'bg-secondary-container text-on-secondary-container font-bold shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${activeTab === 'addresses' ? 1 : 0}` }}>location_on</span>
              Addresses
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-surface-container-high transition-all text-left ${
                activeTab === 'payments'
                  ? 'bg-secondary-container text-on-secondary-container font-bold shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${activeTab === 'payments' ? 1 : 0}` }}>payment</span>
              Payments
            </button>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="lg:col-span-9 flex flex-col gap-lg">
          
          {/* TAB: PROFILE DETAILS */}
          {activeTab === 'profile' && (
            <>
              <div className="bg-white rounded-xl shadow-[0_2px_4px_rgba(6,78,59,0.05)] border border-surface-container-high p-lg flex flex-col md:flex-row gap-lg items-start">
                
                {/* Profile Picture Column */}
                <div className="flex flex-col items-center gap-4 w-full md:w-1/3">
                  <div className="relative group cursor-pointer" onClick={handlePhotoUploadMock}>
                    <img
                      className="w-32 h-32 rounded-full object-cover shadow-[0_4px_12px_rgba(6,78,59,0.1)] border-4 border-surface"
                      alt={user?.name}
                      src={user?.profilePicture || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnMRMnkAOiDTadnzI5cc7ya9s8nSyC8o2dEIaP9EwNsJXcxWpGZ0O-FC_ao-4wQq2u0X9cyhY3yZKQ-B6gSP_cOYQAbNAFCVccg_9TaFbhUUv0wMZY_RZ5yzLp24izP23-Vvuf8d0cdujxyvmsfy8D227NBTIYh_nIMqY1mLuvPwJd2Myn0iZ5_Zg9tiVWmuuLG-CEqBCw6x4yvUOZETRKLQqVi4n6OSoNy7cfnWCcB1tRz6caAlE_AQ'}
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>photo_camera</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">{user?.name}</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {user?.isPremium ? 'Premium Member' : 'Standard Member'}
                    </p>
                  </div>
                  <button
                    onClick={handlePhotoUploadMock}
                    className="mt-2 font-label-md text-label-md text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-lg transition-colors border border-primary/20 font-bold"
                  >
                    Upload New Photo
                  </button>
                </div>

                {/* Personal Information Fields */}
                <div className="w-full md:w-2/3 flex flex-col gap-md">
                  <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface mb-xs font-bold">Personal Information</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">Manage your personal details and how we can reach you.</p>
                  </div>
                  
                  <form onSubmit={handleProfileSubmit} className="flex flex-col gap-sm">
                    <div className="flex flex-col gap-1">
                      <label className="font-label-sm text-label-sm text-on-surface-variant font-medium" htmlFor="fullName">Full Name</label>
                      <input
                        required
                        className="rounded-lg bg-surface-container-low border-outline-variant text-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md p-3 shadow-sm transition-shadow hover:shadow-[0_2px_8px_rgba(6,78,59,0.08)]"
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-label-sm text-label-sm text-on-surface-variant font-medium" htmlFor="emailAddress">Email Address</label>
                      <input
                        required
                        className="rounded-lg bg-surface-container-low border-outline-variant text-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md p-3 shadow-sm transition-shadow hover:shadow-[0_2px_8px_rgba(6,78,59,0.08)]"
                        id="emailAddress"
                        type="email"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-label-sm text-label-sm text-on-surface-variant font-medium" htmlFor="phoneNumber">Phone Number</label>
                      <input
                        className="rounded-lg bg-surface-container-low border-outline-variant text-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md p-3 shadow-sm transition-shadow hover:shadow-[0_2px_8px_rgba(6,78,59,0.08)]"
                        id="phoneNumber"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                      />
                    </div>
                    <div className="mt-md flex justify-end">
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="bg-primary text-on-primary font-label-md text-label-md px-xl py-3 rounded-lg shadow-[0_4px_12px_rgba(6,78,59,0.15)] hover:bg-emerald-700 hover:shadow-[0_6px_16px_rgba(6,78,59,0.2)] hover:scale-[1.02] transition-all duration-200 font-bold disabled:opacity-55"
                      >
                        {savingProfile ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>

              </div>

              {/* Security Bento Boxes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                <div className="bg-white rounded-xl shadow-[0_2px_4px_rgba(6,78,59,0.05)] border border-surface-container-high p-md flex items-center justify-between hover:shadow-[0_4px_12px_rgba(6,78,59,0.08)] transition-shadow">
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface font-bold">Two-Factor Authentication</h4>
                    <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">Add an extra layer of security.</p>
                  </div>
                  <button
                    onClick={() => showToast('Two-Factor Authentication enabled!', 'success')}
                    className="font-label-md text-label-md text-primary hover:bg-surface-container px-3 py-1.5 rounded transition-colors font-bold"
                  >
                    Enable
                  </button>
                </div>
                <div className="bg-white rounded-xl shadow-[0_2px_4px_rgba(6,78,59,0.05)] border border-surface-container-high p-md flex items-center justify-between hover:shadow-[0_4px_12px_rgba(6,78,59,0.08)] transition-shadow">
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface font-bold">Data Privacy</h4>
                    <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">Manage your data preferences.</p>
                  </div>
                  <button
                    onClick={() => showToast('Privacy dashboard loaded!', 'success')}
                    className="font-label-md text-label-md text-primary hover:bg-surface-container px-3 py-1.5 rounded transition-colors font-bold"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </>
          )}

          {/* TAB: ORDER HISTORY */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-xl p-md border border-outline-variant/30 min-h-[400px] text-left space-y-md">
              <header className="border-b border-outline-variant/20 pb-sm mb-md">
                <h3 className="text-headline-lg font-bold text-on-surface">Order History</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Review your past FreshHarvest deliveries and easily reorder your favorites.</p>
              </header>

              {loadingOrders ? (
                <div className="flex justify-center items-center py-xl">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-xl text-on-surface-variant">
                  <span className="material-symbols-outlined text-[48px] text-outline-variant block mb-sm">receipt_long</span>
                  <p className="font-medium">You haven't placed any orders yet.</p>
                  <Link to="/shop" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold inline-block mt-sm shadow-sm hover:bg-emerald-700 transition-colors">
                    Shop Groceries
                  </Link>
                </div>
              ) : (
                <div className="space-y-lg">
                  {orders.map((ord) => (
                    <article 
                      key={ord._id} 
                      className="bg-white rounded-xl p-md border border-outline-variant/30 flex flex-col md:flex-row gap-md transition-all duration-300 hover:shadow-md hover:scale-[1.01] shadow-sm"
                    >
                      {/* Left: Order Meta Details Column */}
                      <div className="flex-grow border-b md:border-b-0 md:border-r border-outline-variant/20 pb-md md:pb-0 md:pr-md md:w-1/3 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-xs">
                            <div>
                              <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block mb-xs">
                                Order ID: #{ord.trackingCode}
                              </span>
                              <h4 className="font-headline-lg text-headline-lg text-on-surface font-bold capitalize">
                                {ord.orderStatus}
                              </h4>
                            </div>
                            
                            {ord.orderStatus === 'Delivered' ? (
                              <div className="bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded-full text-[10px] flex items-center gap-xs font-bold shrink-0">
                                <span className="material-symbols-outlined text-xs">check_circle</span>
                                {new Date(ord.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </div>
                            ) : (
                              <div className="bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full text-[10px] flex items-center gap-xs font-bold shrink-0 animate-pulse">
                                <span className="material-symbols-outlined text-xs">local_shipping</span>
                                {ord.orderStatus}
                              </div>
                            )}
                          </div>

                          <div className="mt-sm">
                            <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Total Amount</p>
                            <p className="font-headline-xl text-headline-xl text-primary font-extrabold mt-xs">${ord.total?.toFixed(2)}</p>
                          </div>
                        </div>

                        <div className="flex gap-sm mt-md">
                          <button 
                            onClick={() => {
                              ord.items?.forEach(item => addToCart(item.productId || item._id, item.quantity));
                              showToast('Added all items back to your cart!', 'success');
                            }}
                            className="flex-1 bg-primary text-on-primary rounded-lg py-2 text-center text-[13px] hover:bg-emerald-700 transition-colors shadow-sm font-bold"
                          >
                            Reorder All
                          </button>
                          <Link 
                            to={`/track-order/${ord._id}`}
                            className="flex-1 border border-primary text-primary rounded-lg py-2 text-center text-[13px] hover:bg-secondary-container/20 transition-colors font-bold"
                          >
                            Track Order
                          </Link>
                        </div>
                      </div>

                      {/* Right: Order Items Gallery Column */}
                      <div className="flex-[2] pt-md md:pt-0 flex flex-col justify-between">
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant mb-sm">
                            {ord.items?.length || 0} {ord.items?.length === 1 ? 'item' : 'items'} in this order
                          </p>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-sm">
                            {ord.items?.slice(0, 4).map((item, itemIdx) => (
                              <div key={itemIdx} className="aspect-square rounded-lg overflow-hidden border border-outline-variant/35 bg-surface relative group">
                                <img 
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                                  alt={item.title} 
                                  src={item.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e'} 
                                />
                                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                                  <span className="text-white font-bold text-[9px] uppercase tracking-wider">Qty: {item.quantity}</span>
                                </div>
                              </div>
                            ))}
                            
                            {ord.items?.length > 4 && (
                              <Link 
                                to={`/track-order/${ord._id}`}
                                className="aspect-square rounded-lg flex items-center justify-center bg-surface-container-low text-primary font-label-sm text-label-sm cursor-pointer hover:bg-surface-container-high transition-colors font-bold border border-outline-variant/30"
                              >
                                +{ord.items.length - 4} More
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="bg-white rounded-xl p-md border border-outline-variant/30 min-h-[400px] space-y-lg text-left">
              <header className="border-b border-outline-variant/20 pb-sm">
                <h3 className="text-headline-lg font-bold text-on-surface">Saved Addresses</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Manage your delivery locations for faster checkout.</p>
              </header>

              {isAddingAddress && (
                <form onSubmit={handleAddressSubmit} className="bg-surface-container-low p-md rounded-xl border border-outline-variant/20 space-y-md max-w-xl animate-fade-in mb-md">
                  <div className="flex justify-between items-center">
                    <h5 className="font-label-md text-label-md text-on-surface font-bold">Add Delivery Location</h5>
                    <button type="button" onClick={() => setIsAddingAddress(false)} className="text-on-surface-variant hover:text-error">
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">Location Label (e.g. Home, Office)</label>
                      <input
                        required
                        type="text"
                        placeholder="Home"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        value={newAddr.name}
                        onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">Phone Number</label>
                      <input
                        required
                        type="text"
                        placeholder="(555) 000-0000"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        value={newAddr.phone}
                        onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col gap-xs md:col-span-2">
                      <label className="text-label-sm font-medium text-on-surface-variant">Street Address</label>
                      <input
                        required
                        type="text"
                        placeholder="123 Orchard Ave"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        value={newAddr.street}
                        onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">City</label>
                      <input
                        required
                        type="text"
                        placeholder="Seattle"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        value={newAddr.city}
                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">State & Zip Code</label>
                      <div className="flex gap-sm">
                        <input
                          required
                          type="text"
                          placeholder="WA"
                          className="w-1/3 p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                          value={newAddr.state}
                          onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                        />
                        <input
                          required
                          type="text"
                          placeholder="98101"
                          className="w-2/3 p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                          value={newAddr.zipCode}
                          onChange={(e) => setNewAddr({ ...newAddr, zipCode: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-md pt-sm">
                    <button type="submit" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold shadow-sm hover:bg-emerald-700 transition-colors">
                      Save Address
                    </button>
                    <button type="button" onClick={() => setIsAddingAddress(false)} className="border border-outline-variant text-on-surface px-md py-sm rounded-lg hover:bg-surface-container-low transition-colors">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
                {/* Map Addresses */}
                {user?.addresses?.map((addr, idx) => {
                  const isDefault = idx === 0;
                  const labelLower = addr.name.toLowerCase();
                  
                  // Icon picking
                  let iconName = 'location_on';
                  if (labelLower.includes('home')) iconName = 'home';
                  else if (labelLower.includes('office') || labelLower.includes('work')) iconName = 'work';
                  else if (labelLower.includes('parent')) iconName = 'family_restroom';

                  return (
                    <div 
                      key={addr._id} 
                      className={`bg-white p-md rounded-xl shadow-sm border relative group transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between min-h-[220px] ${
                        isDefault ? 'border-primary border-2' : 'border-outline-variant/30'
                      }`}
                    >
                      <div>
                        {/* Header details inside card */}
                        <div className="flex justify-between items-start mb-sm">
                          <div className="flex items-center gap-xs">
                            <span className="material-symbols-outlined text-primary">{iconName}</span>
                            <span className="font-label-md text-label-md text-on-surface font-bold capitalize">{addr.name}</span>
                          </div>
                          {isDefault && (
                            <span className="bg-primary-container text-on-primary-container px-2 py-[2px] rounded-full text-[9px] font-bold uppercase tracking-wider">
                              Default
                            </span>
                          )}
                        </div>

                        {/* Middle body info */}
                        <div className="space-y-xs mb-md">
                          <p className="text-label-sm font-semibold text-on-surface">{user?.name}</p>
                          <p className="text-[13px] text-on-surface-variant leading-relaxed">
                            {addr.street}<br />
                            {addr.city}, {addr.state} {addr.zipCode}
                          </p>
                          <p className="text-[13px] text-on-surface-variant flex items-center gap-xs mt-sm font-medium">
                            <span className="material-symbols-outlined text-sm">call</span>
                            {addr.phone}
                          </p>
                        </div>
                      </div>

                      {/* Footer Actions inside card */}
                      <div className="flex items-center gap-md border-t border-outline-variant/10 pt-sm">
                        <button 
                          onClick={() => showToast('Address editing simulation loaded!', 'success')}
                          className="text-primary font-label-sm text-label-sm hover:underline flex items-center gap-[2px] font-bold"
                        >
                          <span className="material-symbols-outlined text-[15px]">edit</span> Edit
                        </button>
                        <button 
                          onClick={() => deleteAddress(addr._id)}
                          className="text-on-surface-variant font-label-sm text-label-sm hover:text-error transition-colors flex items-center gap-[2px] font-bold"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span> Delete
                        </button>
                        {!isDefault && (
                          <button 
                            onClick={() => showToast('Address set as primary!', 'success')}
                            className="ml-auto text-primary text-[11px] border border-primary/45 px-2 py-0.5 rounded hover:bg-primary hover:text-white transition-all font-bold"
                          >
                            Set Default
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Add new address dashed card block */}
                {!isAddingAddress && (
                  <button 
                    onClick={() => setIsAddingAddress(true)}
                    className="border-2 border-dashed border-outline-variant/40 rounded-xl p-md flex flex-col items-center justify-center min-h-[220px] group hover:border-primary hover:bg-surface-container-low/40 transition-all"
                  >
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-all">
                      <span className="material-symbols-outlined text-2xl">add_location_alt</span>
                    </div>
                    <p className="mt-md font-label-md text-label-md text-on-surface-variant group-hover:text-primary font-bold">Add delivery location</p>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB: SAVED CARDS */}
          {activeTab === 'payments' && (
            <div className="bg-white rounded-xl p-md border border-outline-variant/30 min-h-[400px] space-y-lg text-left">
              <header className="border-b border-outline-variant/20 pb-sm">
                <h3 className="text-headline-lg font-bold text-on-surface">Payment Methods</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Manage your saved cards and digital wallets for a faster checkout.</p>
              </header>

              {/* Saved Cards Grid */}
              <section>
                <div className="flex justify-between items-center mb-md">
                  <h4 className="font-label-md text-label-md text-on-surface font-bold">Saved Cards</h4>
                  <span className="text-on-surface-variant font-label-sm text-label-sm">{user?.paymentMethods?.length || 0} methods saved</span>
                </div>

                {isAddingPayment ? (
                  <form onSubmit={handlePaymentSubmit} className="bg-surface-container-low p-md rounded-xl border border-outline-variant/20 space-y-md max-w-md animate-fade-in mb-md">
                    <div className="flex justify-between items-center">
                      <h5 className="font-label-md text-label-md text-on-surface font-bold">Add Credit or Debit Card</h5>
                      <button type="button" onClick={() => setIsAddingPayment(false)} className="text-on-surface-variant hover:text-error">
                        <span className="material-symbols-outlined text-[18px]">close</span>
                      </button>
                    </div>

                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">Cardholder Name</label>
                      <input
                        required
                        type="text"
                        placeholder="Alex Carter"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        value={newPay.cardHolder}
                        onChange={(e) => setNewPay({ ...newPay, cardHolder: e.target.value })}
                      />
                    </div>
                    
                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">Card Number</label>
                      <input
                        required
                        type="text"
                        placeholder="4000 1234 5678 9012"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        value={newPay.cardNumber}
                        onChange={(e) => setNewPay({ ...newPay, cardNumber: e.target.value })}
                      />
                    </div>

                    <div className="flex gap-md">
                      <div className="flex flex-col gap-xs w-1/2">
                        <label className="text-label-sm font-medium text-on-surface-variant">Expiry Date</label>
                        <input
                          required
                          type="text"
                          placeholder="MM/YY"
                          className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                          value={newPay.expiryDate}
                          onChange={(e) => setNewPay({ ...newPay, expiryDate: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-xs w-1/2">
                        <label className="text-label-sm font-medium text-on-surface-variant">CVV</label>
                        <input
                          required
                          type="text"
                          placeholder="***"
                          maxLength={3}
                          className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-1 focus:ring-primary outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-md pt-sm">
                      <button type="submit" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold shadow-sm hover:bg-emerald-700 transition-colors">
                        Save Card
                      </button>
                      <button type="button" onClick={() => setIsAddingPayment(false)} className="border border-outline-variant text-on-surface px-md py-sm rounded-lg hover:bg-surface-container-low transition-colors">
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : null}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  {/* Map Saved Cards */}
                  {user?.paymentMethods?.map((pay, idx) => {
                    const isVisa = pay.cardType?.toLowerCase() === 'visa' || pay.last4.startsWith('4');
                    const cardBgClass = isVisa 
                      ? 'bg-gradient-to-br from-blue-900 to-blue-700' 
                      : 'bg-gradient-to-br from-zinc-800 to-zinc-600';

                    return (
                      <div key={pay._id} className="flex flex-col gap-sm">
                        <div className={`${cardBgClass} w-full aspect-[1.6/1] rounded-xl p-md text-white shadow-md flex flex-col justify-between overflow-hidden relative`}>
                          
                          {/* Card chip & Type Logo */}
                          <div className="flex justify-between items-start">
                            {/* Chip */}
                            <div className="w-10 h-8 bg-yellow-200/35 rounded-md overflow-hidden relative border border-white/20">
                              <div className="absolute inset-0 flex flex-col justify-around py-1 px-2 opacity-50">
                                <div className="h-px bg-white"></div>
                                <div className="h-px bg-white"></div>
                                <div className="h-px bg-white"></div>
                              </div>
                            </div>
                            
                            {/* Logo */}
                            {isVisa ? (
                              <span className="text-xl font-black italic tracking-wide">VISA</span>
                            ) : (
                              <div className="flex -space-x-2.5">
                                <div className="w-7 h-7 rounded-full bg-red-500/90"></div>
                                <div className="w-7 h-7 rounded-full bg-orange-400/90"></div>
                              </div>
                            )}
                          </div>

                          {/* Card Number */}
                          <p className="font-headline-lg tracking-[0.18em] text-white/95 text-lg md:text-xl my-xs font-mono">
                            •••• •••• •••• {pay.last4}
                          </p>

                          {/* Cardholder name & expiry */}
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-[9px] uppercase tracking-widest text-white/60 mb-0.5">Card Holder</p>
                              <p className="font-label-sm text-label-sm uppercase font-semibold">{pay.cardHolder}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] uppercase tracking-widest text-white/60 mb-0.5">Expires</p>
                              <p className="font-label-sm text-label-sm font-semibold">{pay.expiryDate}</p>
                            </div>
                          </div>

                          {/* Default Card Indicator Badge */}
                          {idx === 0 && (
                            <div className="absolute top-3 right-3 flex items-center gap-xs bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/30">
                              <span className="material-symbols-outlined text-[12px] font-bold">check_circle</span>
                              <span className="text-[9px] font-bold uppercase tracking-wider">Default</span>
                            </div>
                          )}
                        </div>

                        {/* Actions buttons */}
                        <div className="flex gap-sm justify-end">
                          {idx !== 0 && (
                            <button 
                              onClick={() => showToast('Card set as default!', 'success')}
                              className="px-3 py-1 text-label-sm text-primary hover:underline font-bold"
                            >
                              Set default
                            </button>
                          )}
                          <button
                            onClick={() => deletePaymentMethod(pay._id)}
                            className="flex items-center gap-xs px-3 py-1 bg-surface-container-low border border-outline-variant/30 rounded-lg font-label-sm text-label-sm text-error hover:bg-error-container/20 transition-colors shadow-sm font-semibold"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span> Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Add New Card dashed button */}
                  {!isAddingPayment && (
                    <button 
                      onClick={() => setIsAddingPayment(true)}
                      className="w-full aspect-[1.6/1] border-2 border-dashed border-outline-variant/40 rounded-xl flex flex-col items-center justify-center gap-sm hover:bg-surface-container-low/40 hover:border-primary group transition-all"
                    >
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-2xl">add</span>
                      </div>
                      <div className="text-center">
                        <p className="font-label-md text-label-md text-on-surface font-bold">Add New Card</p>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">Credit or Debit Card</p>
                      </div>
                    </button>
                  )}
                </div>
              </section>

              {/* Digital Wallets Section */}
              <section className="mt-lg border-t border-outline-variant/20 pt-lg text-left">
                <h4 className="font-label-md text-label-md text-on-surface font-bold mb-md">Digital Wallets</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  
                  {/* Apple Pay */}
                  <div className="bg-white border border-outline-variant/30 rounded-xl p-md flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-sm">
                      <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-white font-black italic text-sm">
                         Pay
                      </div>
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface font-bold">Apple Pay</p>
                        <p className="text-[11px] text-on-surface-variant">Connected via alex.c@icloud.com</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => showToast('Apple Pay disconnected.', 'success')}
                      className="text-error font-label-sm text-label-sm hover:underline font-semibold"
                    >
                      Disconnect
                    </button>
                  </div>

                  {/* Google Pay */}
                  <div className="bg-white border border-outline-variant/30 rounded-xl p-md flex items-center justify-between shadow-sm hover:shadow-md transition-shadow opacity-70">
                    <div className="flex items-center gap-sm">
                      <div className="w-10 h-10 bg-surface-container-high rounded-lg flex items-center justify-center text-on-surface-variant font-bold text-xs">
                        G Pay
                      </div>
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface font-bold">Google Pay</p>
                        <p className="text-[11px] text-on-surface-variant">Not connected</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => showToast('Google Pay connected successfully!', 'success')}
                      className="text-primary font-label-sm text-label-sm hover:underline font-bold"
                    >
                      Connect
                    </button>
                  </div>

                </div>
              </section>

              {/* Security Warning footer block */}
              <div className="bg-primary/5 p-md rounded-xl flex items-start gap-md border border-primary/10">
                <span className="material-symbols-outlined text-primary text-xl">security</span>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface font-bold mb-0.5">Your payment information is secure</p>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    FreshHarvest uses bank-grade encryption and does not store your CVV. All transactions are processed through our PCI-DSS compliant partner.
                  </p>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
