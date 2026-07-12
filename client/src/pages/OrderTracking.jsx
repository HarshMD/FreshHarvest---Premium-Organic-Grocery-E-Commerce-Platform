import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function OrderTracking() {
  const { id } = useParams();
  const { api, showToast } = useApp();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateStatus = async (nextStatus, desc) => {
    try {
      const res = await api.put(`/orders/${id}/timeline`, { status: nextStatus, description: desc });
      if (res.data.success) {
        setOrder(res.data.data);
        showToast(`Order status simulated: ${nextStatus}`, 'success');
      }
    } catch (err) {
      showToast('Failed to update tracking timeline', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex flex-col items-center justify-center gap-md">
        <span className="material-symbols-outlined text-[64px] text-error">error</span>
        <h2 className="text-headline-lg font-bold">Tracking Details Not Found</h2>
        <Link to="/" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold">Return Home</Link>
      </div>
    );
  }

  // Find dynamic checkpoints details
  const hasPlaced = order.trackingTimeline.some(t => t.status === 'Order Placed');
  const hasPrepared = order.trackingTimeline.some(t => t.status === 'Processing');
  const hasOut = order.trackingTimeline.some(t => t.status === 'Out for Delivery');
  const hasDelivered = order.trackingTimeline.some(t => t.status === 'Delivered');

  const placedEvent = order.trackingTimeline.find(t => t.status === 'Order Placed');
  const preparedEvent = order.trackingTimeline.find(t => t.status === 'Processing');
  const outEvent = order.trackingTimeline.find(t => t.status === 'Out for Delivery');
  const deliveredEvent = order.trackingTimeline.find(t => t.status === 'Delivered');

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-xl py-lg">
      
      {/* Header (Simplified info & pulsing badge) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-sm pb-sm border-b border-outline-variant/30 mb-lg">
        <div>
          <h1 className="font-headline-xl text-headline-xl text-on-surface font-extrabold">Order #{order.trackingCode}</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
            {order.orderStatus === 'Delivered' 
              ? 'Arrived contactless at your doorstep.'
              : `Estimated Arrival: 4:30 PM - 5:00 PM (${new Date(order.estimatedDelivery).toLocaleDateString()})`}
          </p>
        </div>
        
        {order.orderStatus !== 'Delivered' && order.orderStatus !== 'Cancelled' ? (
          <div className="bg-primary-container text-on-primary-container font-label-md text-label-md px-4 py-2 rounded-full flex items-center gap-xs shadow-sm animate-pulse">
            <span className="material-symbols-outlined text-sm icon-filled">bolt</span>
            Arriving Today
          </div>
        ) : (
          <div className={`font-label-md text-label-md px-4 py-2 rounded-full flex items-center gap-xs shadow-sm ${
            order.orderStatus === 'Delivered' ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'
          }`}>
            <span className="material-symbols-outlined text-sm icon-filled">
              {order.orderStatus === 'Delivered' ? 'check_circle' : 'cancel'}
            </span>
            {order.orderStatus}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        
        {/* LEFT COLUMN: Map Canvas & Vertical Steps Timeline */}
        <div className="lg:col-span-8 flex flex-col gap-lg">
          
          {/* Live Delivery Map Area */}
          <div className="bg-surface-container-lowest rounded-2xl p-sm shadow-sm overflow-hidden h-[400px] relative group border border-outline-variant/20">
            <img
              className="w-full h-full object-cover rounded-xl transition-transform duration-700 group-hover:scale-[1.01]"
              alt="Delivery Map"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC30cvMTIKJ_PduZuIgVSAz53PTmuzDWRzGrE0bguL-XcyNfxE3Xuddzw0ESqJHMMBXoig4k7_VkwaEmBBjyg4HTbU97jz-3W1iKeR6oB4P15RnLCTgPP5DFrU_7GENGh_X0Y4smOjq3izIV8q0sIJkes0v-auqUKg4ibOs5iVdCDzHheLmcHSPQtvH2yjyvCFTnt4-EYIqoX0IEe1C-7lQwzi_XuZTw-qfJ8MmU7Vz5BMRJ66zxYYWGw"
            />
            
            {/* Map Status Overlay Cards */}
            {order.orderStatus === 'Out for Delivery' && (
              <div className="absolute top-md left-md bg-surface-container-lowest/90 backdrop-blur-sm rounded-lg p-sm shadow-md flex items-center gap-sm border border-outline-variant/30 animate-bounce">
                <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
                  <span className="material-symbols-outlined icon-filled">directions_car</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-surface">15 mins away</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Approaching Pine St.</p>
                </div>
              </div>
            )}
            
            {order.orderStatus === 'Delivered' && (
              <div className="absolute top-md left-md bg-secondary-container/90 backdrop-blur-sm rounded-lg p-sm shadow-md flex items-center gap-sm border border-outline-variant/30">
                <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined">check_circle</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-surface font-bold">Courier Arrived</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Contactless dropoff complete</p>
                </div>
              </div>
            )}

            {order.orderStatus === 'Order Placed' && (
              <div className="absolute top-md left-md bg-surface-container-lowest/90 backdrop-blur-sm rounded-lg p-sm shadow-md flex items-center gap-sm border border-outline-variant/30">
                <div className="w-10 h-10 rounded-full bg-[#f59e0b]/20 text-[#f59e0b] flex items-center justify-center">
                  <span className="material-symbols-outlined">hourglass_empty</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-surface font-bold">Awaiting Prep</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Store is accepting order items</p>
                </div>
              </div>
            )}

            {order.orderStatus === 'Processing' && (
              <div className="absolute top-md left-md bg-surface-container-lowest/90 backdrop-blur-sm rounded-lg p-sm shadow-md flex items-center gap-sm border border-outline-variant/30">
                <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
                  <span className="material-symbols-outlined">restaurant</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-surface font-bold">Packing Items</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Quality checks and cold bags packing</p>
                </div>
              </div>
            )}
          </div>

          {/* Vertical Milestone Progress Timeline */}
          <div className="bg-white rounded-2xl p-lg border border-outline-variant/30 shadow-sm">
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-md font-bold">Tracking Details</h2>
            <div className="relative pl-6">
              {/* Connecting Line */}
              <div className="absolute top-2 bottom-6 left-[1.15rem] w-[2px] bg-surface-variant -z-0"></div>
              <div 
                className="absolute top-2 left-[1.15rem] w-[2px] bg-primary -z-0 transition-all duration-500"
                style={{
                  height: order.orderStatus === 'Delivered' ? '100%' :
                          order.orderStatus === 'Out for Delivery' ? '66%' :
                          order.orderStatus === 'Processing' ? '33%' : '0%'
                }}
              ></div>

              {/* Step 1: Placed */}
              <div className="relative z-10 flex gap-md mb-lg">
                <div className={`w-4 h-4 mt-1.5 rounded-full ring-4 ring-surface ${
                  hasPlaced ? 'bg-primary' : 'bg-surface-variant'
                }`}></div>
                <div>
                  <p className={`font-label-md text-label-md font-bold ${hasPlaced ? 'text-on-surface' : 'text-on-surface-variant'}`}>Order Placed</p>
                  <p className="font-body-md text-body-md text-on-surface-variant text-sm mt-xs">
                    {hasPlaced ? `${new Date(placedEvent.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Confirmed` : 'Pending'}
                  </p>
                </div>
              </div>

              {/* Step 2: Prepared / Processing */}
              <div className="relative z-10 flex gap-md mb-lg">
                <div className={`w-4 h-4 mt-1.5 rounded-full ring-4 ring-surface ${
                  order.orderStatus === 'Processing' ? 'bg-primary animate-ping' : ''
                } ${hasPrepared ? 'bg-primary' : 'bg-surface-variant'}`}></div>
                <div>
                  <p className={`font-label-md text-label-md font-bold ${hasPrepared ? 'text-on-surface' : 'text-on-surface-variant'}`}>Prepared</p>
                  <p className="font-body-md text-body-md text-on-surface-variant text-sm mt-xs">
                    {hasPrepared ? `${new Date(preparedEvent.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Quality checked and bagged` : 'Pending'}
                  </p>
                </div>
              </div>

              {/* Step 3: Out for Delivery */}
              <div className="relative z-10 flex gap-md mb-lg">
                <div className={`w-4 h-4 mt-1.5 rounded-full ring-4 ring-surface ${
                  order.orderStatus === 'Out for Delivery' ? 'bg-primary animate-ping' : ''
                } ${hasOut ? 'bg-primary' : 'bg-surface-variant'}`}></div>
                
                {order.orderStatus === 'Out for Delivery' ? (
                  <div className="bg-primary/5 rounded-lg p-sm w-full border border-primary/10 text-left">
                    <p className="font-label-md text-label-md text-primary font-bold">Out for Delivery</p>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm mt-xs">
                      {new Date(outEvent.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Driver is en route
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-label-md text-label-md font-bold text-on-surface-variant">Out for Delivery</p>
                    <p className="font-body-md text-body-md text-outline text-sm mt-xs">
                      {hasOut ? `${new Date(outEvent.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Driver en route` : 'Pending'}
                    </p>
                  </div>
                )}
              </div>

              {/* Step 4: Delivered */}
              <div className="relative z-10 flex gap-md">
                <div className={`w-4 h-4 mt-1.5 rounded-full ring-4 ring-surface ${
                  hasDelivered ? 'bg-primary' : 'bg-surface-variant'
                }`}></div>
                <div>
                  <p className={`font-label-md text-label-md font-bold ${hasDelivered ? 'text-on-surface' : 'text-on-surface-variant'}`}>Delivered</p>
                  <p className="font-body-md text-body-md text-outline text-sm mt-xs">
                    {hasDelivered ? `${new Date(deliveredEvent.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Contactless dropoff completed` : 'Pending'}
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Driver Info, Delivery Address & Purchased Items Summary */}
        <div className="lg:col-span-4 flex flex-col gap-lg">
          
          {/* Driver Profile Card */}
          <div className="bg-white rounded-2xl p-md border border-outline-variant/30 shadow-sm">
            <div className="flex items-center gap-md">
              <img
                className="w-16 h-16 rounded-full object-cover shadow-sm border border-outline-variant/20"
                alt="Delivery Driver Carlos"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwfU-O2UnSbHVf5LXW7bg-xABMUCEEPJrs45bdOvyPz-le6-0rQ2jC9JECNxgxBBgnEHLgMWjl1myr7t7KhEQBFHwSmKS4rlWcIcsvSOsdYQokHgJVZCDmF0ceKfrd7Dn64eVffz0Tc66gf_uufAgZWs8IivjkQG9D-e3-zAqJ-gJXDlj6LBaOrtcaYzreWiZK5xSfWMGlwawyVdgTXpBnlZlJ91F-vkNKbscsb0O2D9GrWo_5TT6gCQ"
              />
              <div className="flex-grow text-left">
                <h3 className="font-label-md text-label-md text-on-surface text-lg font-bold">Carlos M.</h3>
                <div className="flex items-center text-primary mt-xs">
                  <span className="material-symbols-outlined text-sm icon-filled">star</span>
                  <span className="font-label-sm text-label-sm ml-1 text-on-surface-variant font-medium">4.9 (120+ deliveries)</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-sm mt-md">
              <button
                onClick={() => showToast('Calling Carlos... (simulation)', 'success')}
                className="flex-1 bg-surface-container hover:bg-surface-variant/20 border border-outline-variant/40 text-on-surface font-label-md text-label-md py-2 rounded-lg flex justify-center items-center gap-xs transition-colors font-bold"
              >
                <span className="material-symbols-outlined text-sm">call</span> Call
              </button>
              <button
                onClick={() => showToast('Opening messenger... (simulation)', 'success')}
                className="flex-1 bg-primary hover:bg-emerald-700 text-on-primary font-label-md text-label-md py-2 rounded-lg flex justify-center items-center gap-xs transition-colors shadow-sm font-bold"
              >
                <span className="material-symbols-outlined text-sm">chat</span> Message
              </button>
            </div>
          </div>

          {/* Delivery Address Card with Special Instructions */}
          <div className="bg-white rounded-2xl p-md border border-outline-variant/30 shadow-sm text-left">
            <h3 className="font-label-md text-label-md text-on-surface mb-sm flex items-center gap-xs font-bold">
              <span className="material-symbols-outlined text-primary text-lg">home_pin</span>
              Delivery Address
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              <strong>{order.shippingAddress?.name || 'Home'}</strong><br />
              {order.shippingAddress?.street}<br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}
            </p>
            <p className="font-label-sm text-label-sm text-outline mt-xs italic font-medium">
              "Leave at front door, ring doorbell."
            </p>
          </div>

          {/* Purchased Items Checklist Summary */}
          <div className="bg-white rounded-2xl p-md border border-outline-variant/30 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-md">
              <h3 className="font-label-md text-label-md text-on-surface flex items-center gap-xs font-bold">
                <span className="material-symbols-outlined text-primary text-lg">receipt_long</span>
                Order Items
              </h3>
              <span className="font-label-sm text-label-sm text-primary bg-primary/10 px-2.5 py-1 rounded-full font-bold">
                {order.items?.length || 0} Items
              </span>
            </div>
            
            <ul className="flex flex-col gap-sm">
              {order.items?.map((item) => (
                <li key={item._id} className="flex items-center gap-sm p-sm hover:bg-surface-container-low transition-colors rounded-lg text-left border border-outline-variant/10">
                  <div className="w-12 h-12 rounded-lg bg-surface-variant overflow-hidden shrink-0 border border-outline-variant/20">
                    <img className="w-full h-full object-cover" src={item.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e'} alt={item.title} />
                  </div>
                  <div className="flex-grow">
                    <p className="font-label-sm text-label-sm text-on-surface font-bold line-clamp-1">{item.title}</p>
                    <p className="text-[11px] text-on-surface-variant">Qty: {item.quantity} • ${item.price?.toFixed(2)}</p>
                  </div>
                </li>
              ))}
            </ul>
            
            <div className="mt-md pt-sm border-t border-outline-variant/20 text-center">
              <Link to="/profile" className="text-primary hover:underline font-bold text-label-md transition-colors block">
                Go to Order History
              </Link>
            </div>
          </div>

          {/* Dev Demo Simulation Sandbox Panel */}
          <div className="bg-primary/5 rounded-2xl p-md border border-primary/20 shadow-sm space-y-md text-left">
            <div>
              <span className="bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Demo Sandbox</span>
              <h3 className="text-headline-lg font-bold text-on-surface mt-xs">Simulate Status Transitions</h3>
            </div>
            <p className="text-label-sm text-on-surface-variant">
              Since this is a client demonstration, click the buttons below to trigger tracking updates in real-time.
            </p>
            <div className="flex flex-col gap-sm">
              <button
                disabled={order.orderStatus === 'Processing'}
                onClick={() => handleSimulateStatus('Processing', 'Your organic groceries are being packed and refrigerated.')}
                className="w-full bg-surface hover:bg-surface-variant/20 border border-outline-variant/40 text-on-surface font-label-md text-label-md py-sm rounded-lg text-left pl-md hover:border-primary/55 disabled:opacity-55 font-bold"
              >
                1. Set: Processing
              </button>
              <button
                disabled={order.orderStatus === 'Out for Delivery'}
                onClick={() => handleSimulateStatus('Out for Delivery', 'Courier is on the way in a temperature-controlled vehicle.')}
                className="w-full bg-surface hover:bg-surface-variant/20 border border-outline-variant/40 text-on-surface font-label-md text-label-md py-sm rounded-lg text-left pl-md hover:border-primary/55 disabled:opacity-55 font-bold"
              >
                2. Set: Out for Delivery
              </button>
              <button
                disabled={order.orderStatus === 'Delivered'}
                onClick={() => handleSimulateStatus('Delivered', 'Groceries delivered contactless at your doorstep. Enjoy!')}
                className="w-full bg-surface hover:bg-surface-variant/20 border border-outline-variant/40 text-on-surface font-label-md text-label-md py-sm rounded-lg text-left pl-md hover:border-primary/55 disabled:opacity-55 font-bold"
              >
                3. Set: Delivered
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
