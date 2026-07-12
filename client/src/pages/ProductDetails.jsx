import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { api, token, addToCart, showToast } = useApp();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data.success) {
          const prod = res.data.data.product;
          setProduct(prod);
          setReviews(res.data.data.reviews);
          
          // Pick initial image based on title
          if (prod.title.toLowerCase().includes('gala apple')) {
            setActiveImage('https://lh3.googleusercontent.com/aida-public/AB6AXuCbVhBBwQ1dXKamsmPDp9mdAGMbwhLFEfgTJhLu7X2wcRY9QrlMhXDhuG7FNsSoDY2AfUdRJHFDWHl4_evsr1Ar2T3qYMOD7ZxzPHz2NyNqlnzipJbk6eqWtLp8H_2ELWim358ecODEjlVPFZLaLfTau_UZj5Ib6gXN-3cNMwNan-EFRoO1flDrV4UkxJryKSGcEFDaaMNjViJVXVB1UoRoK_RgrC94x9strn9sEUWAqjWgnFWgOEDjCA');
          } else {
            setActiveImage(prod.images?.[0] || '');
          }
        }
      } catch (err) {
        console.error(err);
        showToast('Failed to load product details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await api.post(`/products/${id}/reviews`, { rating, comment });
      if (res.data.success) {
        showToast('Review submitted successfully!', 'success');
        setReviews([res.data.data, ...reviews]);
        setComment('');
        // Reload details to update averages
        const detailRes = await api.get(`/products/${id}`);
        if (detailRes.data.success) {
          setProduct(detailRes.data.data.product);
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product._id, quantity);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg flex flex-col items-center justify-center gap-md">
        <span className="material-symbols-outlined text-[64px] text-outline-variant">report</span>
        <h2 className="text-headline-lg font-bold">Product Not Found</h2>
        <Link to="/shop" className="bg-primary text-on-primary px-md py-sm rounded-lg">Return to Shop</Link>
      </div>
    );
  }

  const isWeeklyOffer = product.isWeeklyOffer;
  const activePrice = isWeeklyOffer ? product.offerPrice : product.price;

  // Custom gallery images selector
  const getGalleryImages = () => {
    const titleLower = product.title.toLowerCase();
    if (titleLower.includes('gala apple')) {
      return [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCbVhBBwQ1dXKamsmPDp9mdAGMbwhLFEfgTJhLu7X2wcRY9QrlMhXDhuG7FNsSoDY2AfUdRJHFDWHl4_evsr1Ar2T3qYMOD7ZxzPHz2NyNqlnzipJbk6eqWtLp8H_2ELWim358ecODEjlVPFZLaLfTau_UZj5Ib6gXN-3cNMwNan-EFRoO1flDrV4UkxJryKSGcEFDaaMNjViJVXVB1UoRoK_RgrC94x9strn9sEUWAqjWgnFWgOEDjCA',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCKKJpGmbXeZCuL_SIjmqnsWzdH99kHxw8pbfPZv-TDwxkOB-e0pavhQYRFF6nZL8MxEwLj2ENlAmC-A08lVX80nTG8qSbmY7dpa6AZPY1Qu7vo9c8TpmQOzeWFYZ2vBOponim3c7aZA6Mvnc08l5gI03uwJAd7kESbBC0uLi1jObCt8zQ_jjKMcfU8aPmwnbvpuCsRJPVOvFB72fe7tStmzEIif99AlZySz-VwOQ1sBo6kYTotACAcTQ',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDbKwqM08XQkJM9VsMs1O1G930yOlhqRqfnVGe8jPdLIPV55D9LR6c4Zrx47NYa7TKXqx9nlVNqdRl9E8MufAKobYtDtMYKbS6xTtdacMeCaJ-YqdTDIIY2UHcTmTbccpYOxmu_eFQ3csTXeI8OtBCZhtB3BNcfDyFNae0oR2bCt0EC1q0X4Tpm8REo-lhLPB1IYF5MlIyHcLL2rdTB1yNljv8XzZyT17OG8lW6ZRdJ6wpOoS3GjHujsg',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuA-3Ng-kUJ0LHSEhc7VEP_8wXxqk57-xqvBwWT9K9YJfAG_JFOILC2wDg-FLZALca8pAh7g7H-6qmTifv0_FYawAA0-zzrU6P-EX6KemGBcER6DaUy4RyOCQoqPYK18qWBLtnWWqy6pS6vDkxc-ErKGDgBpeJCZb6b2pZBmMaWabuMaCDE0ldB_T24Bpuu7gavwEh2svim1GOQrBSk4sU3UUjF9cgRFa8Nmw73P75-FKMqMeHA5MDtSEA'
      ];
    }
    
    if (product.images && product.images.length > 1) {
      return product.images;
    }
    
    const mainImg = product.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e';
    const catSlug = product.category?.slug || '';
    
    if (catSlug.includes('fruit') || titleLower.includes('strawberry') || titleLower.includes('lemon')) {
      return [
        mainImg,
        'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2',
        'https://images.unsplash.com/photo-1610832958506-ee56336191d1',
        'https://images.unsplash.com/photo-1542838132-92c53300491e'
      ];
    }
    if (catSlug.includes('veggie') || catSlug.includes('vegetable') || titleLower.includes('potato') || titleLower.includes('spinach')) {
      return [
        mainImg,
        'https://images.unsplash.com/photo-1597362925123-77861d3fbac7',
        'https://images.unsplash.com/photo-1566385101042-1a010c129fae',
        'https://images.unsplash.com/photo-1506806732259-39c2d0268443'
      ];
    }
    
    return [
      mainImg,
      'https://images.unsplash.com/photo-1506806732259-39c2d0268443',
      'https://images.unsplash.com/photo-1597362925123-77861d3fbac7',
      'https://images.unsplash.com/photo-1542838132-92c53300491e'
    ];
  };

  // Custom nutrition facts selector
  const getNutritionFacts = () => {
    if (product.nutritionFacts && product.nutritionFacts.length > 0) {
      return product.nutritionFacts;
    }
    const titleLower = product.title.toLowerCase();
    if (titleLower.includes('apple') || titleLower.includes('fruit') || titleLower.includes('strawberry') || titleLower.includes('lemon')) {
      return [
        { name: 'Calories', value: '95' },
        { name: 'Total Fat', value: '0.3g' },
        { name: 'Sodium', value: '2mg' },
        { name: 'Total Carbs', value: '25g' },
        { name: 'Dietary Fiber', value: '4.4g' },
        { name: 'Sugars', value: '19g' }
      ];
    }
    if (titleLower.includes('sourdough') || titleLower.includes('bread') || titleLower.includes('bakery')) {
      return [
        { name: 'Calories', value: '185' },
        { name: 'Total Fat', value: '1.2g' },
        { name: 'Sodium', value: '380mg' },
        { name: 'Total Carbs', value: '36g' },
        { name: 'Dietary Fiber', value: '2.1g' },
        { name: 'Protein', value: '6g' }
      ];
    }
    return [
      { name: 'Calories', value: '110' },
      { name: 'Total Fat', value: '0.5g' },
      { name: 'Sodium', value: '15mg' },
      { name: 'Total Carbs', value: '18g' },
      { name: 'Dietary Fiber', value: '3.2g' },
      { name: 'Protein', value: '2.5g' }
    ];
  };

  const galleryImages = getGalleryImages();
  const nutritionFacts = getNutritionFacts();

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-gutter lg:px-xl py-lg text-left">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex text-on-surface-variant font-label-sm text-label-sm mb-md">
        <ol className="flex items-center space-x-2">
          <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
          <li><span className="material-symbols-outlined text-[14px]">chevron_right</span></li>
          <li><Link to="/shop" className="hover:text-primary transition-colors">Produce</Link></li>
          <li><span className="material-symbols-outlined text-[14px]">chevron_right</span></li>
          <li><Link to={`/shop?category=${product.category?.slug}`} className="hover:text-primary transition-colors capitalize">{product.category?.name || 'Category'}</Link></li>
          <li><span className="material-symbols-outlined text-[14px]">chevron_right</span></li>
          <li aria-current="page" className="text-on-surface font-semibold truncate max-w-[200px]">{product.title}</li>
        </ol>
      </nav>

      {/* Product Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mb-xl">
        {/* Left Column: Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-sm">
          <div className="w-full aspect-square rounded-xl overflow-hidden bg-surface-container-highest flex items-center justify-center relative shadow-sm group">
            <img 
              alt={product.title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
              src={activeImage} 
            />
            <div className="absolute top-sm left-sm flex flex-col gap-xs">
              {product.isOrganic && (
                <span className="bg-primary-container text-on-primary-container font-label-sm text-[11px] px-3 py-1 rounded-full shadow-sm flex items-center gap-1 font-bold">
                  <span className="material-symbols-outlined text-[14px]">eco</span> Organic
                </span>
              )}
              {product.inventory > 0 ? (
                <span className="bg-secondary-container text-on-secondary-container font-label-sm text-[11px] px-3 py-1 rounded-full shadow-sm w-fit font-bold">
                  Fresh
                </span>
              ) : (
                <span className="bg-error-container text-on-error-container font-label-sm text-[11px] px-3 py-1 rounded-full shadow-sm w-fit font-bold">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          {galleryImages.length > 0 && (
            <div className="grid grid-cols-4 gap-sm">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`aspect-square rounded-lg overflow-hidden bg-surface-container border-2 transition-colors ${
                    activeImage === img ? 'border-primary' : 'border-transparent hover:border-outline-variant'
                  }`}
                >
                  <img alt={`${product.title} thumb ${idx}`} className="w-full h-full object-cover" src={img} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Details & Actions */}
        <div className="lg:col-span-5 flex flex-col pt-md lg:pt-0">
          <h1 className="font-display-lg text-[28px] lg:text-display-lg font-display-lg text-on-surface mb-xs leading-tight font-extrabold">
            {product.title}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mb-md font-medium">
            {product.isOrganic ? '100% Certified Organic • Sourced Fresh Daily' : 'Premium Quality Fresh Product'}
          </p>

          {/* Rating */}
          <div className="flex items-center space-x-2 mb-md">
            <div className="flex text-[#f59e0b]">
              {[1, 2, 3, 4, 5].map((star) => {
                const ratingVal = product.rating || 4.8;
                const fullStar = star <= Math.floor(ratingVal);
                const halfStar = !fullStar && star === Math.ceil(ratingVal) && (ratingVal % 1 !== 0);
                return (
                  <span key={star} className={`material-symbols-outlined text-[20px] ${fullStar || halfStar ? 'icon-fill' : ''}`}>
                    {fullStar ? 'star' : halfStar ? 'star_half' : 'star'}
                  </span>
                );
              })}
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant font-bold">
              {product.rating || 4.8} ({product.numReviews || 124} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline space-x-2 mb-lg">
            {isWeeklyOffer && (
              <span className="font-label-md text-label-md text-outline line-through">
                ${product.price?.toFixed(2)}
              </span>
            )}
            <span className="font-headline-xl text-headline-xl text-primary font-bold">
              ${activePrice?.toFixed(2)}
            </span>
            <span className="font-body-md text-body-md text-on-surface-variant">/ {product.unit}</span>
          </div>

          <hr className="border-outline-variant/30 mb-lg" />

          {/* Actions Bento Box */}
          <div className="bg-white rounded-xl p-md shadow-sm border border-outline-variant/20 mb-lg">
            <div className="flex flex-col space-y-md">
              {/* Quantity */}
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface font-bold">Quantity ({product.unit}s)</span>
                <div className="flex items-center bg-surface-container rounded-lg p-1">
                  <button
                    onClick={decrementQuantity}
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-surface-variant text-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">remove</span>
                  </button>
                  <span className="w-12 text-center font-label-md text-label-md text-on-surface font-bold">{quantity}</span>
                  <button
                    onClick={incrementQuantity}
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-surface-variant text-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">add</span>
                  </button>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex flex-col space-y-sm">
                <button
                  onClick={() => addToCart(product._id, quantity)}
                  className="w-full bg-primary hover:bg-emerald-700 text-on-primary font-label-md text-label-md py-3 rounded-lg shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 font-bold"
                >
                  <span className="material-symbols-outlined">shopping_cart</span>
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="w-full bg-secondary-container hover:bg-secondary-container/85 text-on-secondary-container font-label-md text-label-md py-3 rounded-lg transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 font-bold"
                >
                  <span className="material-symbols-outlined">bolt</span>
                  Buy Now
                </button>
              </div>

              <p className="font-label-sm text-label-sm text-on-surface-variant text-center mt-2 flex items-center justify-center gap-1 font-bold">
                <span className="material-symbols-outlined text-[16px] text-primary">local_shipping</span>
                Free delivery tomorrow with Premium membership
              </p>
            </div>
          </div>

          {/* Info Accordions */}
          <div className="space-y-4">
            {/* Description */}
            <details className="group bg-white rounded-xl border border-outline-variant/20 overflow-hidden" open>
              <summary className="flex items-center justify-between p-sm cursor-pointer list-none font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors font-bold">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">description</span>
                  Description
                </div>
                <span className="material-symbols-outlined transition-transform group-open:rotate-180">expand_more</span>
              </summary>
              <div className="p-sm pt-0 font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {product.description || 'Our products are sourced fresh daily from local cooperatives. Free of synthetic chemicals, pesticides, or coloring.'}
              </div>
            </details>

            {/* Nutrition facts table */}
            {nutritionFacts.length > 0 && (
              <details className="group bg-white rounded-xl border border-outline-variant/20 overflow-hidden">
                <summary className="flex items-center justify-between p-sm cursor-pointer list-none font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors font-bold">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">nutrition</span>
                    Nutrition Facts
                  </div>
                  <span className="material-symbols-outlined transition-transform group-open:rotate-180">expand_more</span>
                </summary>
                <div className="p-sm pt-0 font-body-md text-body-md text-on-surface-variant">
                  <table className="w-full text-sm">
                    <tbody>
                      {nutritionFacts.map((fact, idx) => (
                        <tr key={idx} className="border-b border-outline-variant/20 last:border-b-0">
                          <td className="py-2 text-on-surface-variant font-medium">{fact.name}</td>
                          <td className="py-2 text-right font-bold text-on-surface">{fact.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="bg-white rounded-2xl p-md border border-outline-variant/30 mt-xl text-left">
        <h3 className="font-headline-xl text-headline-xl text-on-surface mb-lg font-extrabold border-b border-outline-variant/10 pb-xs">
          Customer Reviews ({reviews.length})
        </h3>

        {/* Write a review (authenticated only) */}
        {token ? (
          <form onSubmit={handleReviewSubmit} className="bg-surface-container-low p-md rounded-xl border border-outline-variant/20 mb-xl space-y-md max-w-2xl">
            <h4 className="font-label-md text-label-md text-on-surface font-bold">Write a Review</h4>
            <div className="flex items-center gap-sm">
              <label className="text-label-sm text-on-surface-variant font-bold">Rating:</label>
              <div className="flex gap-1 text-[#f59e0b]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="hover:scale-110 transition-transform flex items-center justify-center"
                  >
                    <span className={`material-symbols-outlined ${star <= rating ? 'icon-fill' : ''}`}>star</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-xs">
              <label className="text-label-sm text-on-surface-variant font-bold">Comments</label>
              <textarea
                rows={3}
                required
                placeholder="Share your experience with this grocery item..."
                className="w-full p-sm rounded-lg border border-outline-variant bg-surface focus:ring-2 focus:ring-primary focus:border-primary text-body-md outline-none text-on-surface"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-primary hover:bg-emerald-700 text-on-primary px-md py-sm rounded-lg font-label-md font-bold disabled:opacity-55 shadow-sm transition-all"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <div className="bg-surface-container-lowest p-md rounded-xl text-center border border-outline-variant/20 mb-xl max-w-2xl">
            <p className="text-on-surface-variant text-body-md font-medium">
              Please log in to submit a rating and review for this product.
            </p>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-md max-w-3xl">
          {reviews.length === 0 ? (
            <p className="text-on-surface-variant text-body-md py-md text-center font-medium">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="border-b border-outline-variant/10 pb-md last:border-b-0 last:pb-0 space-y-xs">
                <div className="flex justify-between items-center">
                  <span className="font-label-md text-label-md text-on-surface font-bold">{rev.userName}</span>
                  <span className="text-label-sm text-on-surface-variant font-medium">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex text-[#f59e0b] mb-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={`material-symbols-outlined text-[18px] ${star <= rev.rating ? 'icon-fill' : ''}`}>star</span>
                  ))}
                </div>
                <p className="text-body-md text-on-surface-variant leading-relaxed font-medium">
                  {rev.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
