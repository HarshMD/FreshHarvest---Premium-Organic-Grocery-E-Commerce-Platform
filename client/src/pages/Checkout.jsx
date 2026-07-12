import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Checkout() {
  const {
    user,
    cart,
    token,
    getSubtotal,
    getTax,
    getDeliveryCharge,
    getFinalTotal,
    addAddress,
    addPaymentMethod,
    api,
    clearCart,
    showToast
  } = useApp();

  const navigate = useNavigate();

  // Redirect if unauthenticated
  if (!token) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex flex-col items-center justify-center gap-md">
        <span className="material-symbols-outlined text-[64px] text-outline-variant">lock</span>
        <h2 className="text-headline-lg font-bold">Please Log In</h2>
        <p className="text-on-surface-variant">You must log in to proceed to secure checkout.</p>
      </div>
    );
  }

  // Redirect if empty cart
  if (cart.items.length === 0) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex flex-col items-center justify-center gap-md">
        <span className="material-symbols-outlined text-[64px] text-outline-variant">shopping_basket</span>
        <h2 className="text-headline-lg font-bold">Your Cart is Empty</h2>
        <Link to="/shop" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold">Shop Groceries</Link>
      </div>
    );
  }

  // Steps state: 1: 'shipping', 2: 'slot', 3: 'payment', 4: 'confirm'
  const [activeStep, setActiveStep] = useState('shipping');

  // Address variables
  const [selectedAddressId, setSelectedAddressId] = useState(
    user?.addresses?.find((a) => a.isDefault)?._id || user?.addresses?.[0]?._id || ''
  );
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });

  // Delivery slot options
  const [selectedSlot, setSelectedSlot] = useState('');
  const slotOptions = [
    { id: 'standard', name: 'Standard Delivery (Today, 2:00 PM - 4:00 PM)', price: 0 },
    { id: 'express', name: 'Express Delivery (Within 1 hour)', price: 4.99 },
    { id: 'scheduled', name: 'Scheduled Delivery (Tomorrow, 10:00 AM - 12:00 PM)', price: 0 }
  ];

  // Payment info variables
  const [selectedPaymentId, setSelectedPaymentId] = useState(
    user?.paymentMethods?.find((p) => p.isDefault)?._id || user?.paymentMethods?.[0]?._id || ''
  );
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [newPay, setNewPay] = useState({
    cardHolder: user?.name || '',
    cardNumber: '',
    expiryDate: '',
  });

  // Calculate pricing based on slot choices
  const slotObject = slotOptions.find(s => s.id === selectedSlot);
  const extraSlotFee = slotObject ? slotObject.price : 0;
  const baseDeliveryFee = getDeliveryCharge();
  const deliveryFee = baseDeliveryFee + extraSlotFee;
  const finalTotal = getSubtotal() + getTax() + deliveryFee;

  const handleAddressSelect = (id) => {
    setSelectedAddressId(id);
    setIsAddingAddress(false);
  };

  const handleNewAddressSubmit = async (e) => {
    e.preventDefault();
    const success = await addAddress(newAddr);
    if (success) {
      setIsAddingAddress(false);
      setNewAddr({ name: '', phone: '', street: '', city: '', state: '', zipCode: '' });
      // Automatically select the newly created address
      const resProfile = await api.get('/auth/profile');
      if (resProfile.data.success) {
        const list = resProfile.data.data.addresses;
        if (list.length > 0) {
          setSelectedAddressId(list[list.length - 1]._id);
        }
      }
    }
  };

  const handleNewPaymentSubmit = async (e) => {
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
      setNewPay({ cardHolder: user?.name || '', cardNumber: '', expiryDate: '' });
      // Select the newly added payment
      const resProfile = await api.get('/auth/profile');
      if (resProfile.data.success) {
        const list = resProfile.data.data.paymentMethods;
        if (list.length > 0) {
          setSelectedPaymentId(list[list.length - 1]._id);
        }
      }
    }
  };

  const handlePlaceOrder = async () => {
    const activeAddress = user.addresses.find((a) => a._id.toString() === selectedAddressId.toString());
    let activeCard = user.paymentMethods?.find((p) => p._id.toString() === selectedPaymentId.toString());

    if (!activeAddress) {
      showToast('Please select a valid delivery address.', 'error');
      return;
    }

    const items = cart.items.map((item) => ({
      product: item.product._id,
      title: item.product.title,
      price: item.product.isWeeklyOffer ? item.product.offerPrice : item.product.price,
      quantity: item.quantity,
      image: item.product.images?.[0] || '',
    }));

    const orderPayload = {
      shippingAddress: activeAddress,
      paymentMethod: {
        cardType: activeCard?.cardType || 'Visa',
        last4: activeCard?.last4 || '4242',
      },
      items,
      subtotal: getSubtotal(),
      deliveryCharge: deliveryFee,
      tax: getTax(),
      discount: 0,
      total: finalTotal,
      deliverySlot: slotObject?.name || 'Standard Delivery'
    };

    try {
      const res = await api.post('/orders', orderPayload);
      if (res.data.success) {
        showToast('Order placed successfully!', 'success');
        clearCart();
        navigate(`/order-confirmed/${res.data.data._id}`);
      }
    } catch (err) {
      showToast('Failed to place order', 'error');
    }
  };

  // Get active step index for progress bar
  const getStepNumber = () => {
    if (activeStep === 'shipping') return 1;
    if (activeStep === 'slot') return 2;
    if (activeStep === 'payment') return 3;
    return 4; // confirm/review
  };

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg">
      <h1 className="font-headline-xl text-headline-xl mb-lg font-bold hidden md:block">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        {/* Left Column: Multi-Step Accordions */}
        <div className="lg:col-span-8 flex flex-col gap-lg">
          
          {/* Progress Bar (Dynamic Progress Line & Icons) */}
          <div className="flex items-center justify-between relative mb-md px-lg z-0">
            {/* Background line */}
            <div className="absolute left-[40px] right-[40px] top-5 -translate-y-1/2 h-[3px] bg-outline-variant/30 rounded-full z-0"></div>
            {/* Active progress line */}
            <div 
              className="absolute left-[40px] top-5 -translate-y-1/2 h-[3px] bg-primary rounded-full z-0 transition-all duration-300"
              style={{ width: `calc(((100% - 80px) / 3) * ${getStepNumber() - 1})` }}
            ></div>
            
            {/* Step 1: Shipping */}
            <div className="flex flex-col items-center gap-xs cursor-pointer relative z-10" onClick={() => setActiveStep('shipping')}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-body-md transition-all relative z-10 ${
                getStepNumber() >= 1 ? 'bg-primary text-on-primary shadow-sm scale-110' : 'bg-surface-variant text-on-surface-variant'
              }`}>
                {getStepNumber() > 1 ? (
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                ) : '1'}
              </div>
              <span className={`font-label-sm text-label-sm ${getStepNumber() >= 1 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                Shipping
              </span>
            </div>

            {/* Step 2: Slot */}
            <div className="flex flex-col items-center gap-xs cursor-pointer relative z-10" onClick={() => selectedAddressId && setActiveStep('slot')}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-body-md transition-all relative z-10 ${
                getStepNumber() >= 2 ? 'bg-primary text-on-primary shadow-sm scale-110' : 'bg-surface-variant text-on-surface-variant'
              }`}>
                {getStepNumber() > 2 ? (
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                ) : '2'}
              </div>
              <span className={`font-label-sm text-label-sm ${getStepNumber() >= 2 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                Delivery Slot
              </span>
            </div>

            {/* Step 3: Payment */}
            <div className="flex flex-col items-center gap-xs cursor-pointer relative z-10" onClick={() => selectedSlot && setActiveStep('payment')}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-body-md transition-all relative z-10 ${
                getStepNumber() >= 3 ? 'bg-primary text-on-primary shadow-sm scale-110' : 'bg-surface-variant text-on-surface-variant'
              }`}>
                {getStepNumber() > 3 ? (
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                ) : '3'}
              </div>
              <span className={`font-label-sm text-label-sm ${getStepNumber() >= 3 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                Payment
              </span>
            </div>

            {/* Step 4: Confirm */}
            <div className="flex flex-col items-center gap-xs cursor-pointer relative z-10" onClick={() => selectedPaymentId && setActiveStep('confirm')}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-body-md transition-all relative z-10 ${
                getStepNumber() >= 4 ? 'bg-primary text-on-primary shadow-sm scale-110' : 'bg-surface-variant text-on-surface-variant'
              }`}>
                4
              </div>
              <span className={`font-label-sm text-label-sm ${getStepNumber() >= 4 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                Confirm
              </span>
            </div>
          </div>

          {/* 1. SHIPPING ADDRESS SECTION */}
          <section className="bg-surface shadow-[0_2px_4px_rgba(6,78,59,0.04)] rounded-xl p-md border border-outline-variant/30">
            <div className="flex justify-between items-center mb-md">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">local_shipping</span>
                <h2 className="font-headline-lg text-headline-lg font-bold">Delivery Address</h2>
              </div>
              {activeStep !== 'shipping' && selectedAddressId && (
                <button
                  onClick={() => setActiveStep('shipping')}
                  className="text-primary hover:underline font-bold text-label-sm flex items-center gap-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span> Edit
                </button>
              )}
            </div>

            {activeStep === 'shipping' ? (
              <div className="space-y-md">
                {/* Saved Addresses List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  {user?.addresses?.map((addr) => (
                    <div
                      key={addr._id}
                      onClick={() => handleAddressSelect(addr._id)}
                      className={`border-2 rounded-xl p-sm cursor-pointer relative transition-transform hover:scale-[1.01] ${
                        selectedAddressId === addr._id
                          ? 'border-primary bg-primary-container/5'
                          : 'border-outline-variant/30 bg-surface'
                      }`}
                    >
                      {selectedAddressId === addr._id && (
                        <div className="absolute top-sm right-sm text-primary">
                          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        </div>
                      )}
                      <h3 className="font-label-md text-label-md font-bold mb-xs">{addr.name}</h3>
                      <p className="font-body-md text-body-md text-on-surface-variant">{addr.street}</p>
                      <p className="font-body-md text-body-md text-on-surface-variant">{addr.city}, {addr.state} {addr.zipCode}</p>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-xs font-semibold">{addr.phone}</p>
                    </div>
                  ))}
                  
                  {/* Dashed Add New Address trigger */}
                  {!isAddingAddress && (
                    <div
                      onClick={() => setIsAddingAddress(true)}
                      className="border border-outline border-dashed rounded-lg p-sm flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-variant/50 transition-colors h-full min-h-[120px]"
                    >
                      <span className="material-symbols-outlined mb-xs">add</span>
                      <span className="font-label-md text-label-md font-bold">Add New Address</span>
                    </div>
                  )}
                </div>

                {/* Inline Address Creation Form */}
                {isAddingAddress && (
                  <form onSubmit={handleNewAddressSubmit} className="bg-surface-container-low p-sm rounded-xl border border-outline-variant/30 space-y-md mt-md">
                    <h3 className="font-label-md text-label-md font-bold text-primary">New Delivery Address</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                      <div className="flex flex-col gap-xs">
                        <label className="text-label-sm font-medium text-on-surface-variant">Label (e.g. Home, Office)</label>
                        <input
                          required
                          type="text"
                          className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                          value={newAddr.name}
                          onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-xs">
                        <label className="text-label-sm font-medium text-on-surface-variant">Phone Number</label>
                        <input
                          required
                          type="text"
                          className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                          value={newAddr.phone}
                          onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-xs md:col-span-2">
                        <label className="text-label-sm font-medium text-on-surface-variant">Street Address</label>
                        <input
                          required
                          type="text"
                          className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                          value={newAddr.street}
                          onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-xs">
                        <label className="text-label-sm font-medium text-on-surface-variant">City</label>
                        <input
                          required
                          type="text"
                          className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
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
                            placeholder="CA"
                            className="w-1/3 p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                            value={newAddr.state}
                            onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                          />
                          <input
                            required
                            type="text"
                            placeholder="94016"
                            className="w-2/3 p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                            value={newAddr.zipCode}
                            onChange={(e) => setNewAddr({ ...newAddr, zipCode: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-md pt-xs">
                      <button type="submit" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold shadow-sm">Save & Use Address</button>
                      <button type="button" onClick={() => setIsAddingAddress(false)} className="border border-outline-variant text-on-surface px-md py-sm rounded-lg">Cancel</button>
                    </div>
                  </form>
                )}

                {selectedAddressId && (
                  <div className="pt-md border-t border-outline-variant/10 flex justify-end">
                    <button
                      onClick={() => setActiveStep('slot')}
                      className="bg-primary hover:bg-emerald-700 text-on-primary px-xl py-sm rounded-xl font-bold transition-all shadow-sm"
                    >
                      Continue to Delivery Slot
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Selected Summary View
              selectedAddressId && (
                <div className="bg-surface-container-low/40 p-sm rounded-lg border border-outline-variant/10">
                  {(() => {
                    const addr = user?.addresses?.find(a => a._id.toString() === selectedAddressId.toString());
                    return addr ? (
                      <p className="text-body-md text-on-surface-variant">
                        <strong>{addr.name}</strong> — {addr.street}, {addr.city}, {addr.state} {addr.zipCode} ({addr.phone})
                      </p>
                    ) : <p className="text-error">No address selected.</p>;
                  })()}
                </div>
              )
            )}
          </section>

          {/* 2. DELIVERY SLOT SECTION */}
          <section className={`bg-surface shadow-[0_2px_4px_rgba(6,78,59,0.04)] rounded-xl p-md border border-outline-variant/30 transition-all ${
            !selectedAddressId ? 'opacity-50 pointer-events-none' : ''
          }`}>
            <div className="flex justify-between items-center mb-md">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">schedule</span>
                <h2 className="font-headline-lg text-headline-lg font-bold">Delivery Slot</h2>
              </div>
              {activeStep !== 'slot' && selectedSlot && (
                <button
                  onClick={() => setActiveStep('slot')}
                  className="text-primary hover:underline font-bold text-label-sm flex items-center gap-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span> Edit
                </button>
              )}
            </div>

            {!selectedAddressId ? (
              <p className="font-body-md text-body-md text-on-surface-variant">Please complete shipping address to view available times.</p>
            ) : activeStep === 'slot' ? (
              <div className="space-y-md animate-fade-in">
                {/* Delivery Fee Promotion Banner */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-sm flex items-start gap-sm text-left">
                  <span className="material-symbols-outlined text-primary text-[20px] mt-[2px]">info</span>
                  <div className="text-label-sm text-on-surface-variant leading-relaxed">
                    <p className="font-bold text-primary">Delivery Fee Policy</p>
                    {getSubtotal() < 50 ? (
                      <p className="mt-xs">
                        Orders under <strong>$50.00</strong> incur a base delivery fee of <strong>$4.99</strong>. 
                        Add <strong className="text-primary font-bold">${(50 - getSubtotal()).toFixed(2)}</strong> more to your cart to qualify for <strong>Free Base Delivery</strong>!
                      </p>
                    ) : (
                      <p className="mt-xs text-primary font-semibold">
                        🎉 Awesome! Your order qualifies for <strong>Free Base Delivery</strong> (subtotal is $50.00 or above).
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-sm">
                  {slotOptions.map((opt) => (
                    <label
                      key={opt.id}
                      onClick={() => setSelectedSlot(opt.id)}
                      className={`flex items-center justify-between p-sm border-2 rounded-xl cursor-pointer transition-all ${
                        selectedSlot === opt.id
                          ? 'border-primary bg-primary-container/5 font-bold'
                          : 'border-outline-variant/30 hover:border-outline-variant'
                      }`}
                    >
                      <div className="flex items-center gap-sm text-body-md">
                        <span className="material-symbols-outlined text-primary">
                          {selectedSlot === opt.id ? 'radio_button_checked' : 'radio_button_unchecked'}
                        </span>
                        <span>{opt.name}</span>
                      </div>
                      <span className="text-label-md font-bold text-primary">
                        {opt.price === 0 ? 'Free' : `+$${opt.price.toFixed(2)}`}
                      </span>
                    </label>
                  ))}
                </div>

                {selectedSlot && (
                  <div className="pt-md border-t border-outline-variant/10 flex justify-between">
                    <button
                      onClick={() => setActiveStep('shipping')}
                      className="px-lg py-sm rounded-xl border border-outline-variant font-label-md text-on-surface hover:bg-surface-variant/20 font-bold"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setActiveStep('payment')}
                      className="bg-primary hover:bg-emerald-700 text-on-primary px-xl py-sm rounded-xl font-bold transition-all shadow-sm"
                    >
                      Continue to Payment
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Selected Summary View
              selectedSlot && (
                <div className="bg-surface-container-low/40 p-sm rounded-lg border border-outline-variant/10">
                  <p className="text-body-md text-on-surface-variant">
                    {slotOptions.find(o => o.id === selectedSlot)?.name}
                  </p>
                </div>
              )
            )}
          </section>

          {/* 3. PAYMENT METHOD SECTION */}
          <section className={`bg-surface shadow-[0_2px_4px_rgba(6,78,59,0.04)] rounded-xl p-md border border-outline-variant/30 transition-all ${
            !selectedSlot ? 'opacity-50 pointer-events-none' : ''
          }`}>
            <div className="flex justify-between items-center mb-md">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">payment</span>
                <h2 className="font-headline-lg text-headline-lg font-bold">Payment Method</h2>
              </div>
              {activeStep !== 'payment' && selectedPaymentId && (
                <button
                  onClick={() => setActiveStep('payment')}
                  className="text-primary hover:underline font-bold text-label-sm flex items-center gap-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span> Edit
                </button>
              )}
            </div>

            {!selectedSlot ? (
              <p className="font-body-md text-body-md text-on-surface-variant">Please select a delivery slot to proceed to payment.</p>
            ) : activeStep === 'payment' ? (
              <div className="space-y-md">
                {/* Saved Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  {user?.paymentMethods?.map((pay) => (
                    <div
                      key={pay._id}
                      onClick={() => { setSelectedPaymentId(pay._id); setIsAddingPayment(false); }}
                      className={`p-sm rounded-xl border-2 cursor-pointer relative h-32 flex flex-col justify-between transition-all ${
                        selectedPaymentId === pay._id
                          ? 'border-primary bg-gradient-to-r from-emerald-800 to-teal-900 text-white shadow-md'
                          : 'border-outline-variant/30 bg-surface hover:border-outline-variant'
                      }`}
                    >
                      {selectedPaymentId === pay._id && (
                        <div className="absolute top-sm right-sm text-teal-300">
                          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        </div>
                      )}
                      <div>
                        <span className={`text-[10px] uppercase font-bold tracking-widest block ${selectedPaymentId === pay._id ? 'text-teal-200' : 'text-outline'}`}>
                          {pay.cardType}
                        </span>
                        <strong className={`text-label-md font-bold block mt-xs font-mono ${selectedPaymentId === pay._id ? 'text-white' : 'text-on-surface'}`}>
                          •••• •••• •••• {pay.last4}
                        </strong>
                      </div>
                      <div className={`flex justify-between items-center text-label-sm ${selectedPaymentId === pay._id ? 'text-teal-100' : 'text-on-surface-variant'}`}>
                        <span>{pay.cardHolder}</span>
                        <span className="font-mono">{pay.expiryDate}</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* Dashed Add New Card trigger */}
                  {!isAddingPayment && (
                    <div
                      onClick={() => setIsAddingPayment(true)}
                      className="border border-outline border-dashed rounded-lg p-sm flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-variant/50 transition-colors h-32"
                    >
                      <span className="material-symbols-outlined mb-xs">add</span>
                      <span className="font-label-md text-label-md font-bold">Add New Card</span>
                    </div>
                  )}
                </div>

                {/* Inline Card Creation Form */}
                {isAddingPayment && (
                  <form onSubmit={handleNewPaymentSubmit} className="bg-surface-container-low p-sm rounded-xl border border-outline-variant/30 space-y-md mt-md max-w-md">
                    <h3 className="font-label-md text-label-md font-bold text-primary">New Payment Method</h3>
                    <div className="flex flex-col gap-xs">
                      <label className="text-label-sm font-medium text-on-surface-variant">Cardholder Name</label>
                      <input
                        required
                        type="text"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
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
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                        value={newPay.cardNumber}
                        onChange={(e) => setNewPay({ ...newPay, cardNumber: e.target.value.replace(/\D/g, '') })}
                      />
                    </div>
                    <div className="flex flex-col gap-xs w-1/2">
                      <label className="text-label-sm font-medium text-on-surface-variant">Expiry Date (MM/YY)</label>
                      <input
                        required
                        type="text"
                        placeholder="12/28"
                        className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface"
                        value={newPay.expiryDate}
                        onChange={(e) => setNewPay({ ...newPay, expiryDate: e.target.value })}
                      />
                    </div>
                    <div className="flex gap-md pt-xs">
                      <button type="submit" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold shadow-sm">Save & Use Card</button>
                      <button type="button" onClick={() => setIsAddingPayment(false)} className="border border-outline-variant text-on-surface px-md py-sm rounded-lg">Cancel</button>
                    </div>
                  </form>
                )}

                {selectedPaymentId && (
                  <div className="pt-md border-t border-outline-variant/10 flex justify-between">
                    <button
                      onClick={() => setActiveStep('slot')}
                      className="px-lg py-sm rounded-xl border border-outline-variant font-label-md text-on-surface hover:bg-surface-variant/20 font-bold"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setActiveStep('confirm')}
                      className="bg-primary hover:bg-emerald-700 text-on-primary px-xl py-sm rounded-xl font-bold transition-all shadow-sm"
                    >
                      Continue to Confirm
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Selected Summary View
              selectedPaymentId && (
                <div className="bg-surface-container-low/40 p-sm rounded-lg border border-outline-variant/10">
                  {(() => {
                    const pay = user?.paymentMethods?.find(p => p._id.toString() === selectedPaymentId.toString());
                    return pay ? (
                      <p className="text-body-md text-on-surface-variant">
                        <strong>{pay.cardType}</strong> ending in •••• {pay.last4} ({pay.cardHolder})
                      </p>
                    ) : <p className="text-error">No payment method selected.</p>;
                  })()}
                </div>
              )
            )}
          </section>

          {/* 4. CONFIRM ORDER SECTION */}
          <section className={`bg-surface shadow-[0_2px_4px_rgba(6,78,59,0.04)] rounded-xl p-md border border-outline-variant/30 transition-all ${
            !selectedPaymentId ? 'opacity-50 pointer-events-none' : ''
          }`}>
            <div className="flex items-center gap-sm mb-md">
              <span className="material-symbols-outlined text-primary">verified_user</span>
              <h2 className="font-headline-lg text-headline-lg font-bold">Confirm Order</h2>
            </div>

            {activeStep === 'confirm' ? (
              <div className="space-y-md">
                <div className="bg-primary-container/10 p-md rounded-xl border border-primary/20 space-y-sm text-left">
                  <h3 className="font-label-md text-label-md text-primary font-bold">Final Review Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-md text-body-md text-on-surface-variant">
                    <div>
                      <strong className="block text-on-surface">Deliver To:</strong>
                      {(() => {
                        const addr = user?.addresses?.find(a => a._id.toString() === selectedAddressId.toString());
                        return addr ? `${addr.street}, ${addr.city}, ${addr.state} ${addr.zipCode}` : '';
                      })()}
                    </div>
                    <div>
                      <strong className="block text-on-surface">Time Slot:</strong>
                      {slotObject?.name}
                    </div>
                    <div>
                      <strong className="block text-on-surface">Payment:</strong>
                      {(() => {
                        const pm = user?.paymentMethods?.find(p => p._id.toString() === selectedPaymentId.toString());
                        return pm ? `${pm.cardType} ending in •••• ${pm.last4}` : '';
                      })()}
                    </div>
                  </div>
                </div>

                <div className="flex gap-md pt-md">
                  <button
                    onClick={() => setActiveStep('payment')}
                    className="px-lg py-sm rounded-xl border border-outline-variant font-label-md text-on-surface hover:bg-surface-variant/20 font-bold"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="bg-primary hover:bg-emerald-700 text-on-primary px-xl py-sm rounded-xl font-bold transition-all shadow-md hover:scale-[1.01]"
                  >
                    Place Secure Order
                  </button>
                </div>
              </div>
            ) : (
              <p className="font-body-md text-body-md text-on-surface-variant">Please fill delivery and payment information above to verify order details.</p>
            )}
          </section>

        </div>

        {/* Right Column: Order Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="bg-surface shadow-[0_8px_16px_rgba(6, 78, 59, 0.06)] rounded-xl p-md border border-outline-variant/30 sticky top-[100px] space-y-md">
            <h2 className="font-headline-lg text-headline-lg font-bold">Order Summary</h2>

            {/* Scrollable Items List */}
            <div className="flex flex-col gap-sm max-h-[250px] overflow-y-auto pr-xs border-b border-outline-variant/20 pb-sm">
              {cart.items.map((item) => {
                const prod = item.product;
                if (!prod) return null;
                const activePrice = prod.isWeeklyOffer ? prod.offerPrice : prod.price;
                return (
                  <div key={item._id} className="flex items-start gap-sm pb-sm border-b border-outline-variant/10 last:border-0 last:pb-0">
                    <div className="w-14 h-14 rounded bg-surface-variant flex-shrink-0 relative overflow-hidden border border-outline-variant/20">
                      <img alt={prod.title} className="object-cover w-full h-full" src={prod.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e'} />
                    </div>
                    <div className="flex-grow">
                      <h4 className="font-label-sm text-label-sm font-bold text-on-surface line-clamp-1">{prod.title}</h4>
                      <p className="text-[11px] text-on-surface-variant">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-label-sm text-label-sm font-bold">${(activePrice * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            {/* Discount Code */}
            <div className="flex gap-xs">
              <input
                className="flex-grow bg-surface-container-low rounded-lg border border-outline-variant px-sm py-xs font-body-md text-body-md focus:ring-primary focus:border-primary text-on-surface"
                placeholder="Discount code"
                type="text"
              />
              <button
                onClick={() => showToast('Promo code applied! (simulation)', 'success')}
                className="bg-surface-variant text-on-surface-variant px-sm py-xs rounded-lg font-label-md text-label-md hover:bg-surface-dim transition-colors font-bold border border-outline-variant/30"
              >
                Apply
              </button>
            </div>

            {/* Price Calculations */}
            <div className="flex flex-col gap-xs border-b border-outline-variant/20 pb-md">
              <div className="flex justify-between font-body-md text-body-md text-on-surface-variant">
                <span>Subtotal</span>
                <span>${getSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-body-md text-body-md text-on-surface-variant items-start">
                <span>Delivery Fee</span>
                <div className="text-right">
                  <span className="font-bold">{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</span>
                  {getSubtotal() < 50 ? (
                    <span className="block text-[10px] text-on-surface-variant/75 mt-0.5">
                      Includes $4.99 base fee (Subtotal &lt; $50)
                    </span>
                  ) : (
                    <span className="block text-[10px] text-primary mt-0.5 font-semibold">
                      Free base delivery applied!
                    </span>
                  )}
                </div>
              </div>
              <div className="flex justify-between font-body-md text-body-md text-on-surface-variant">
                <span>Estimated Tax (8%)</span>
                <span>${getTax().toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between font-headline-lg text-headline-lg font-bold">
              <span>Total</span>
              <span className="text-primary">${finalTotal.toFixed(2)}</span>
            </div>

            {/* Dynamic CTA Button inside Sidebar */}
            {activeStep === 'shipping' && (
              <button
                disabled={!selectedAddressId}
                onClick={() => setActiveStep('slot')}
                className="w-full bg-primary hover:bg-emerald-700 text-on-primary font-bold text-label-md py-sm rounded-lg transition-colors shadow-sm disabled:opacity-55"
              >
                Continue to Delivery Slot
              </button>
            )}
            {activeStep === 'slot' && (
              <button
                disabled={!selectedSlot}
                onClick={() => setActiveStep('payment')}
                className="w-full bg-primary hover:bg-emerald-700 text-on-primary font-bold text-label-md py-sm rounded-lg transition-colors shadow-sm disabled:opacity-55"
              >
                Continue to Payment
              </button>
            )}
            {activeStep === 'payment' && (
              <button
                disabled={!selectedPaymentId}
                onClick={() => setActiveStep('confirm')}
                className="w-full bg-primary hover:bg-emerald-700 text-on-primary font-bold text-label-md py-sm rounded-lg transition-colors shadow-sm disabled:opacity-55"
              >
                Continue to Confirm
              </button>
            )}
            {activeStep === 'confirm' && (
              <button
                onClick={handlePlaceOrder}
                className="w-full bg-primary hover:bg-emerald-700 text-on-primary font-bold text-label-md py-sm rounded-lg transition-colors shadow-sm"
              >
                Place Secure Order
              </button>
            )}

            <p className="font-label-sm text-label-sm text-on-surface-variant text-center mt-sm flex items-center justify-center gap-xs">
              <span className="material-symbols-outlined text-[16px]">lock</span> Secure connection
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
