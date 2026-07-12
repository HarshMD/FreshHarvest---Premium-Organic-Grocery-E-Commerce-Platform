import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function OrderConfirmed() {
  const { id } = useParams();
  const { api } = useApp();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef(null);

  useEffect(() => {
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
    fetchOrderDetails();
  }, [id]);

  // Confetti Canvas Celebration Effect
  useEffect(() => {
    if (loading || !order || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Fit canvas to window
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    const particles = [];
    const colors = ['#10b981', '#006c49', '#6ffbbe', '#adedd3', '#ffdad7'];

    const createParticle = () => ({
      x: Math.random() * canvas.width,
      y: -10,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 3 + 2,
      angle: Math.random() * 6,
      spin: Math.random() * 0.2 - 0.1
    });

    // Populate particles
    for (let i = 0; i < 60; i++) {
      setTimeout(() => {
        if (canvasRef.current) {
          particles.push(createParticle());
        }
      }, i * 35);
    }

    let animationFrameId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, idx) => {
        p.y += p.speed;
        p.angle += p.spin;
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();

        if (p.y > canvas.height) {
          particles[idx] = createParticle(); // Recycle particle
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Stop confetti after 6 seconds to free CPU resources
    const timeoutId = setTimeout(() => {
      cancelAnimationFrame(animationFrameId);
      if (canvasRef.current) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }, 6000);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(timeoutId);
    };
  }, [loading, order]);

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
        <h2 className="text-headline-lg font-bold">Order Details Not Found</h2>
        <Link to="/" className="bg-primary text-on-primary px-md py-sm rounded-lg font-bold">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="flex-grow w-full max-w-2xl mx-auto px-margin-mobile md:px-0 py-lg relative">
      
      {/* Confetti canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[100]" />

      {/* Success Hero */}
      <section className="text-center mb-xl">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary-container text-primary mb-md shadow-sm animate-bounce">
          <span className="material-symbols-outlined text-4xl icon-filled" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
        </div>
        <h1 className="font-headline-xl text-headline-xl text-on-surface font-extrabold mb-xs">Thank You for Your Order!</h1>
        <p className="text-on-surface-variant font-body-lg">Order #{order.trackingCode}</p>
      </section>

      <div className="flex flex-col gap-md text-left">
        
        {/* Delivery Status Card */}
        <div className="bg-white rounded-xl p-md border border-outline-variant/30 shadow-sm flex items-start gap-md">
          <div className="p-sm bg-primary-container text-on-primary-container rounded-lg shrink-0">
            <span className="material-symbols-outlined">local_shipping</span>
          </div>
          <div>
            <h3 className="font-label-md text-primary font-bold mb-xs">Delivery Status</h3>
            <p className="font-body-md text-on-surface">
              Your order is confirmed and will arrive by:{' '}
              <strong className="text-primary font-bold">
                {new Date(order.estimatedDelivery).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}{' '}
                ({order.deliverySlot || '10:00 AM - 12:00 PM'})
              </strong>
            </p>
          </div>
        </div>

        {/* Delivery Address Card */}
        <div className="bg-white rounded-xl p-md border border-outline-variant/30 shadow-sm flex items-start gap-md">
          <div className="p-sm bg-surface-container-high text-secondary rounded-lg shrink-0">
            <span className="material-symbols-outlined">location_on</span>
          </div>
          <div>
            <h3 className="font-label-md text-primary font-bold mb-xs">Delivery Address</h3>
            <p className="font-body-md text-on-surface font-semibold">{order.shippingAddress?.name}</p>
            <p className="font-body-md text-on-surface-variant mt-0.5">{order.shippingAddress?.street}</p>
            <p className="font-body-md text-on-surface-variant">
              {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}
            </p>
          </div>
        </div>

        {/* Order Summary Card */}
        <div className="bg-white rounded-xl p-md border border-outline-variant/30 shadow-sm">
          <h3 className="font-headline-lg text-headline-lg font-bold mb-md text-on-surface">Order Summary</h3>
          
          <div className="space-y-sm mb-lg">
            {order.items?.map((item) => (
              <div key={item._id} className="flex items-center gap-md py-sm border-b border-outline-variant/10 last:border-0">
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container border border-outline-variant/15">
                  <img className="w-full h-full object-cover" src={item.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e'} alt={item.title} />
                </div>
                <div className="flex-grow">
                  <h4 className="font-label-md text-on-surface font-bold line-clamp-1">{item.title}</h4>
                  <p className="text-label-sm text-on-surface-variant mt-xs">Qty: {item.quantity}</p>
                </div>
                <p className="font-label-md text-on-surface font-bold">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          {/* Price Breakdown */}
          <div className="bg-surface-container-low p-md rounded-lg space-y-sm">
            <div className="flex justify-between text-body-md text-on-surface-variant">
              <span>Subtotal</span>
              <span>${order.subtotal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-body-md text-primary font-bold">
              <span>Delivery Fee</span>
              <span>{order.deliveryCharge === 0 ? 'FREE' : `$${order.deliveryCharge?.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-body-md text-on-surface-variant">
              <span>Estimated Tax</span>
              <span>${order.tax?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-sm mt-sm border-t border-outline-variant/35 font-bold text-headline-lg text-on-surface">
              <span>Total</span>
              <span>${order.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-col md:flex-row gap-sm pt-md w-full">
          <Link
            to={`/track-order/${order._id}`}
            className="flex-1 bg-primary text-on-primary py-4 rounded-lg font-label-md flex items-center justify-center gap-xs shadow-sm hover:bg-emerald-700 transition-colors font-bold"
          >
            <span className="material-symbols-outlined text-lg">track_changes</span>
            Track Your Order
          </Link>
          <Link
            to="/shop"
            className="flex-1 bg-white border-2 border-primary text-primary py-4 rounded-lg font-label-md flex items-center justify-center gap-xs hover:bg-secondary-container transition-all font-bold"
          >
            <span className="material-symbols-outlined text-lg">shopping_basket</span>
            Back to Shopping
          </Link>
        </div>

      </div>
    </div>
  );
}
