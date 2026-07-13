import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../database/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';

dotenv.config();

const IMAGES = {
  gala_apple: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbVhBBwQ1dXKamsmPDp9mdAGMbwhLFEfgTJhLu7X2wcRY9QrlMhXDhuG7FNsSoDY2AfUdRJHFDWHl4_evsr1Ar2T3qYMOD7ZxzPHz2NyNqlnzipJbk6eqWtLp8H_2ELWim358ecODEjlVPFZLaLfTau_UZj5Ib6gXN-3cNMwNan-EFRoO1flDrV4UkxJryKSGcEFDaaMNjViJVXVB1UoRoK_RgrC94x9strn9sEUWAqjWgnFWgOEDjCA',
  categories_fruits: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&w=600&h=600&q=80',
  categories_staples: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&h=600&q=80',
  citrus_splash: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=600&h=600&q=80'
};

const run = async () => {
  await connectDB();

  // Clear existing collections
  await User.deleteMany({});
  await Category.deleteMany({});
  await Product.deleteMany({});
  await Review.deleteMany({});
  await Order.deleteMany({});

  console.log('Database cleared.');

  // Create Users
  const user1 = new User({
    name: 'Alex Carter',
    email: 'user@freshharvest.com',
    password: 'password123',
    role: 'user',
    phone: '+1 (555) 123-4567',
    profilePicture: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnMRMnkAOiDTadnzI5cc7ya9s8nSyC8o2dEIaP9EwNsJXcxWpGZ0O-FC_ao-4wQq2u0X9cyhY3yZKQ-B6gSP_cOYQAbNAFCVccg_9TaFbhUUv0wMZY_RZ5yzLp24izP23-Vvuf8d0cdujxyvmsfy8D227NBTIYh_nIMqY1mLuvPwJd2Myn0iZ5_Zg9tiVWmuuLG-CEqBCw6x4yvUOZETRKLQqVi4n6OSoNy7cfnWCcB1tRz6caAlE_AQ',
    isPremium: true,
    addresses: [
      {
        name: 'Home',
        phone: '+1 555 123 4567',
        street: '123 Forest Hill Road',
        city: 'Greenwood',
        state: 'CA',
        zipCode: '90210',
        country: 'USA',
        isDefault: true,
      },
      {
        name: 'Office',
        phone: '+1 555 987 6543',
        street: '456 Tech Park Way',
        city: 'Silicon Valley',
        state: 'CA',
        zipCode: '94016',
        country: 'USA',
      }
    ],
    paymentMethods: [
      {
        cardType: 'Visa',
        cardHolder: 'Alex Carter',
        last4: '4242',
        expiryDate: '12/28',
        isDefault: true,
      }
    ]
  });

  const admin = new User({
    name: 'FreshHarvest Admin',
    email: 'admin@freshharvest.com',
    password: 'adminpassword',
    role: 'admin',
  });

  await user1.save();
  await admin.save();
  console.log('Users seeded.');

  // Create Categories
  const categoriesData = [
    { name: 'Fresh Fruits', slug: 'fruits', icon: 'eco', isFeatured: true, image: IMAGES.categories_fruits },
    { name: 'Vegetables', slug: 'vegetables', icon: 'local_dining', isFeatured: true, image: IMAGES.citrus_splash },
    { name: 'Dairy & Eggs', slug: 'dairy-eggs', icon: 'egg_alt', isFeatured: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&h=600&q=80' },
    { name: 'Bakery', slug: 'bakery', icon: 'bakery_dining', isFeatured: true, image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=600&h=600&q=80' },
    { name: 'Meat & Seafood', slug: 'meat-seafood', icon: 'set_meal', isFeatured: true, image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=600&h=600&q=80' },
    { name: 'Pantry Staples', slug: 'pantry-staples', icon: 'store', isFeatured: true, image: IMAGES.categories_staples }
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await Category.create(cat);
    categories[cat.slug] = created;
  }
  console.log('Categories seeded.');

  // Create exactly 30 food items (5 per category) with unique, delicious Unsplash images
  const products = [];

  const addProduct = (catSlug, details) => {
    products.push({
      category: categories[catSlug]._id,
      ...details,
      inventory: details.inventory || 150,
      rating: details.rating || parseFloat((4.3 + Math.random() * 0.6).toFixed(1)),
      numReviews: details.numReviews || Math.floor(Math.random() * 150) + 20,
    });
  };

  // 1. Fresh Fruits
  addProduct('fruits', {
    title: 'Organic Gala Apples',
    description: 'Our Organic Gala Apples are hand-picked from certified organic orchards. Known for their mild, sweet flavor and crisp texture, they are perfect for snacking, salads, or baking.',
    price: 4.99,
    unit: 'lb',
    images: [IMAGES.gala_apple],
    isOrganic: true,
    isWeeklyOffer: true,
    offerPrice: 3.99,
    nutritionFacts: [
      { name: 'Calories', value: '95' },
      { name: 'Total Fat', value: '0.3g' },
      { name: 'Sodium', value: '2mg' },
      { name: 'Total Carbs', value: '25g' },
      { name: 'Dietary Fiber', value: '4.4g' },
      { name: 'Sugars', value: '19g' }
    ]
  });
  addProduct('fruits', {
    title: 'Organic Bananas',
    description: 'A sweet, potassium-rich organic bunch of bananas. Harvested at optimal ripeness to guarantee maximum flavor and nutrition.',
    price: 1.99,
    unit: 'bunch',
    images: ['https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('fruits', {
    title: 'Organic Strawberries',
    description: 'Sweet, juicy, and ruby-red organic strawberries. Locally grown and packed with antioxidants.',
    price: 3.49,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true,
    isWeeklyOffer: true,
    offerPrice: 1.75
  });
  addProduct('fruits', {
    title: 'Organic Blueberries',
    description: 'Plump, sweet organic blueberries. A delicious and nutritious superfood snack.',
    price: 4.49,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('fruits', {
    title: 'Organic Meyer Lemons',
    description: 'Naturally sweeter and thinner-skinned lemons with a citrus floral aroma. Ideal for juices, baking, and marinades.',
    price: 2.99,
    unit: 'lb',
    images: ['https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });

  // 2. Vegetables
  addProduct('vegetables', {
    title: 'Organic Broccoli Crowns',
    description: 'Fresh organic broccoli crowns. High in fiber, vitamin C, and perfect for roasting or steaming.',
    price: 2.49,
    unit: 'lb',
    images: ['https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('vegetables', {
    title: 'Sweet Carrots',
    description: 'Crisp and sweet carrots, freshly harvested. Perfect for healthy snacks, soups, and roasting.',
    price: 1.49,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1444312645910-ffa97365665d?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('vegetables', {
    title: 'Organic Spinach Bag',
    description: 'Tender baby spinach leaves, pre-washed and ready to eat. A great base for salads and green smoothies.',
    price: 3.29,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('vegetables', {
    title: 'Red Cherry Tomatoes',
    description: 'Sweet, bite-sized cherry tomatoes. Adds a burst of flavor to salads, pastas, and skewers.',
    price: 2.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('vegetables', {
    title: 'Sweet Bell Peppers',
    description: 'A colorful mix of crisp bell peppers. Great for fajitas, stir-fries, or eating raw with dip.',
    price: 3.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1563565038-a533ad315e22?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });

  // 3. Dairy & Eggs
  addProduct('dairy-eggs', {
    title: 'Farm Fresh Whole Milk (1L)',
    description: 'Cold, premium pasteurized whole milk in a traditional glass bottle. Rich, creamy, and loaded with Calcium.',
    price: 2.99,
    unit: 'bottle',
    images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true,
    isWeeklyOffer: true,
    offerPrice: 2.49
  });
  addProduct('dairy-eggs', {
    title: 'Organic Cage-Free Eggs',
    description: 'A dozen large, grade-A farm fresh brown eggs. High in protein and healthy fats.',
    price: 4.99,
    unit: 'dozen',
    images: ['https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('dairy-eggs', {
    title: 'Salted Creamery Butter',
    description: 'Rich and creamy salted butter churned from sweet cream. Perfect for cooking and baking.',
    price: 3.89,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('dairy-eggs', {
    title: 'Greek Yogurt Plain',
    description: 'Thick, creamy, and high-protein plain Greek yogurt. Great with fruit, honey, or in smoothies.',
    price: 4.49,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('dairy-eggs', {
    title: 'Sharp Cheddar Cheese block',
    description: 'A block of naturally aged, sharp cheddar cheese. Rich, robust flavor profile.',
    price: 3.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });

  // 4. Bakery
  addProduct('bakery', {
    title: 'Artisan Sourdough Loaf',
    description: 'Freshly baked sourdough bread loaf with a perfectly scored crusty exterior and soft, airy crumb inside.',
    price: 5.99,
    unit: 'loaf',
    images: ['https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true,
    isWeeklyOffer: true,
    offerPrice: 4.50
  });
  addProduct('bakery', {
    title: 'Whole Wheat Sliced Bread',
    description: 'Baked fresh daily whole wheat sandwich bread. Rich in fiber and nutrition.',
    price: 3.49,
    unit: 'loaf',
    images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('bakery', {
    title: 'Butter Croissants (4-pack)',
    description: 'Flaky, buttery croissants baked to golden perfection. Great for breakfast sandwiches.',
    price: 4.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('bakery', {
    title: 'Chocolate Chip Muffins',
    description: 'Sweet, moist bakery muffins loaded with premium semi-sweet chocolate chips.',
    price: 3.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('bakery', {
    title: 'English Muffins (6-pack)',
    description: 'Classic recipe English muffins, perfect when toasted with butter and jam.',
    price: 2.89,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });

  // 5. Meat & Seafood
  addProduct('meat-seafood', {
    title: 'Organic Chicken Breast',
    description: 'Boneless, skinless organic chicken breasts. Lean protein sourced from certified humanely-raised farms.',
    price: 6.99,
    unit: 'lb',
    images: ['https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('meat-seafood', {
    title: 'Grass-Fed Ribeye Steak',
    description: 'A premium cut of juicy, marbeled grass-fed ribeye steak. Perfect for pan-searing or grilling.',
    price: 15.99,
    unit: 'lb',
    images: ['https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('meat-seafood', {
    title: 'Fresh Atlantic Salmon Fillet',
    description: 'Rich in Omega-3 fatty acids, fresh skin-on Atlantic salmon. Sustainably harvested.',
    price: 12.99,
    unit: 'lb',
    images: ['https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('meat-seafood', {
    title: 'Raw Peeled Shrimp',
    description: 'Tail-off peeled and deveined raw shrimp. Freshly frozen to lock in quality.',
    price: 8.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('meat-seafood', {
    title: 'Organic Chicken Wings',
    description: 'Certified organic chicken wings, perfect for baking, air-frying, or game day gatherings.',
    price: 5.49,
    unit: 'lb',
    images: ['https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });

  // 6. Pantry Staples
  addProduct('pantry-staples', {
    title: 'Organic Extra Virgin Olive Oil',
    description: 'Cold-pressed extra virgin organic olive oil. Premium quality cooking oil for dressings and sauteing.',
    price: 8.99,
    unit: 'bottle',
    images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('pantry-staples', {
    title: 'Pure Maple Syrup',
    description: '100% pure organic grade-A maple syrup. Rich, authentic sweetener for pancakes and baking.',
    price: 6.49,
    unit: 'bottle',
    images: ['https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: true
  });
  addProduct('pantry-staples', {
    title: 'Ground Coffee Dark Roast',
    description: 'A bag of aromatic, dark roasted ground coffee beans. Bold and rich flavor.',
    price: 7.99,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('pantry-staples', {
    title: 'Spaghetti Pasta Pack',
    description: 'Semolina flour spaghetti noodles. Perfect for classic pasta dinners.',
    price: 1.89,
    unit: 'pack',
    images: ['https://images.unsplash.com/photo-1563379091339-03b21ab4a4c8?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });
  addProduct('pantry-staples', {
    title: 'Dark Chocolate Bar',
    description: 'Premium dark chocolate bar (72% cacao). An indulgent, antioxidant-rich sweet treat.',
    price: 2.99,
    unit: 'bar',
    images: ['https://images.unsplash.com/photo-1511381939415-e44015463834?auto=format&fit=crop&w=600&h=600&q=80'],
    isOrganic: false
  });

  const createdProducts = await Product.insertMany(products);
  console.log(`Seeded ${createdProducts.length} products successfully.`);

  // Seed a sample review for Organic Gala Apples
  const galaAppleProduct = await Product.findOne({ title: 'Organic Gala Apples' });
  if (galaAppleProduct) {
    await Review.create({
      product: galaAppleProduct._id,
      user: user1._id,
      userName: user1.name,
      rating: 5,
      comment: 'Absolutely love these apples! They are super fresh, sweet, and crisp. Reminds me of apple picking in Autumn. Delivery was fast!'
    });
    console.log('Sample review seeded for Organic Gala Apples.');
  }

  // Seed sample orders for Alex Carter
  console.log('Seeding sample orders...');
  const applesItem = createdProducts.find(p => p.title === 'Organic Gala Apples');
  const bananasItem = createdProducts.find(p => p.title === 'Organic Bananas');
  const milkItem = createdProducts.find(p => p.title === 'Farm Fresh Whole Milk (1L)');
  const sourdoughItem = createdProducts.find(p => p.title === 'Artisan Sourdough Loaf');

  if (applesItem && bananasItem && milkItem && sourdoughItem) {
    // Order 1: Delivered
    const order1 = new Order({
      user: user1._id,
      items: [
        {
          product: applesItem._id,
          title: applesItem.title,
          price: applesItem.price,
          quantity: 2,
          image: applesItem.images[0]
        },
        {
          product: milkItem._id,
          title: milkItem.title,
          price: milkItem.price,
          quantity: 1,
          image: milkItem.images[0]
        }
      ],
      shippingAddress: user1.addresses[0],
      paymentMethod: {
        cardType: user1.paymentMethods[0].cardType,
        last4: user1.paymentMethods[0].last4
      },
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      subtotal: 12.97,
      deliveryCharge: 4.99,
      tax: 1.04,
      discount: 0,
      total: 19.00,
      trackingCode: 'FH-' + Math.floor(100000 + Math.random() * 900000),
      trackingTimeline: [
        { status: 'Order Placed', description: 'Your order has been placed successfully.', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        { status: 'Processing', description: 'Our team is carefully picking and packing your items.', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000) },
        { status: 'Out for Delivery', description: 'Courier Alex is on the way to your delivery location.', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        { status: 'Delivered', description: 'Order handed over directly to customer.', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000) }
      ],
      estimatedDelivery: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      deliverySlot: 'Standard Delivery (Free Base)'
    });

    // Order 2: Out for Delivery (Active)
    const order2 = new Order({
      user: user1._id,
      items: [
        {
          product: sourdoughItem._id,
          title: sourdoughItem.title,
          price: sourdoughItem.price,
          quantity: 1,
          image: sourdoughItem.images[0]
        },
        {
          product: bananasItem._id,
          title: bananasItem.title,
          price: bananasItem.price,
          quantity: 3,
          image: bananasItem.images[0]
        }
      ],
      shippingAddress: user1.addresses[0],
      paymentMethod: {
        cardType: user1.paymentMethods[0].cardType,
        last4: user1.paymentMethods[0].last4
      },
      paymentStatus: 'Paid',
      orderStatus: 'Out for Delivery',
      subtotal: 11.96,
      deliveryCharge: 9.98,
      tax: 0.96,
      discount: 0,
      total: 22.90,
      trackingCode: 'FH-' + Math.floor(100000 + Math.random() * 900000),
      trackingTimeline: [
        { status: 'Order Placed', description: 'Your order has been placed successfully.', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
        { status: 'Processing', description: 'Our team is carefully picking and packing your items.', timestamp: new Date(Date.now() - 90 * 60 * 1000) },
        { status: 'Out for Delivery', description: 'Courier Alex is on the way to your delivery location.', timestamp: new Date(Date.now() - 20 * 60 * 1000) }
      ],
      estimatedDelivery: new Date(Date.now() + 15 * 60 * 1000),
      deliverySlot: 'Express Delivery (Premium Slot)'
    });

    await order1.save();
    await order2.save();
    console.log('Sample orders seeded successfully.');
  }

  console.log('Seeding complete. Exiting.');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
