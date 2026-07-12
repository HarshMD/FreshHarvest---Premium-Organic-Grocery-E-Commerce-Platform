import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../database/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';

dotenv.config();

// Stitch Image URLs
const IMAGES = {
  apples: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBD122h6iRQe-kA6lPfTwn1ocN6h3d27sb4zwjTdiXBc_JKzHbm34OAOjC4OeuoOZ3Cak_lkPck3vcXsfUBQGa25Hm5O4cOWuscDJeHKhCBBbE2q9qJDcYZ5FMCyeiYaz-4Z0bBhbsLf6RvJgeq75SF9Op2yweNAOtj5tS78JJAtoxUPXzvdSz8IfzcTKzW7jttrsPjPJAm5bYqyITz_iJPhEXoeK_4hqaTEl5cP1e5Rct_UrLPGgCf3w',
  gala_apple: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbVhBBwQ1dXKamsmPDp9mdAGMbwhLFEfgTJhLu7X2wcRY9QrlMhXDhuG7FNsSoDY2AfUdRJHFDWHl4_evsr1Ar2T3qYMOD7ZxzPHz2NyNqlnzipJbk6eqWtLp8H_2ELWim358ecODEjlVPFZLaLfTau_UZj5Ib6gXN-3cNMwNan-EFRoO1flDrV4UkxJryKSGcEFDaaMNjViJVXVB1UoRoK_RgrC94x9strn9sEUWAqjWgnFWgOEDjCA',
  milk: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDrCQcrd-aH8ca5H0vAs8ygDW6_8VgKNQ6C0KI41cV6eVG_D9BoxCV0GL9WxLq4o5mg1oSEIjXqLhAnOYonFE10nGLvgrWCSRS0UB01LVS9lixP3oO-WKjnbPIuHvII97WtsK0DrfNeWWtqxZYEVGhgVwi61Ksp0_PwBfglQwO54W9tG_0ugF84r-Rj7DMXsWN3Z4nJD9dR0A5IgwcMlS0NNuUWXWswDLSrgz5riTmHHG9bmRAdCQU9Sg',
  sourdough: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBkanTEnT_1FHY5xgw9aCJn7PU8Sp8yrPNtj2USaS4iDQGr0Q6xwMq1-2mYM72DXFPtGh6iYGU1tLIYZq6HB_AV0JVCRggNMvoJ94v753daazbL4eevly-ikClsgYGVYnWjZNcnJwJDjlLr0LCHXxdMJY2YKkHN_13EcxdQX2S6jyQdH7XRA5IwHK8FW_AM5s9yE9ZTCSopRHD0CzlssXDpT7FmHjwJGH82FPTDYg7ZScpRC-Jpnk0Tpw',
  bananas: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBIBttAgKrJtp5c0F3vYbKos1SLVEAi2vAp56cEyZk6L1udR9qC08DT2xa1YaXS2Qvmc10fw-4aMY4SnoN0yM7haYmK2dul6QzPQES2SXeGEGDmJdZcqrCGcJ_VmYjmz39zFih4LVqpc48oXbt2ENy4IxLleH1X-XDxzK8URnd7QL_2jDFXA56LvL_tkcOkWta1TCIxdYbvD-KWVeGbOB9I_e1g6eddc0vuMD8ooNlesazDQGKgE193Nw',
  categories_fruits: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDci8k4-ilwkEnymosqTYPivXg1Q9yeIL_Uf7bd-w3s8b5-z09glVGYj94AVt5_Hhwh-eCBjwyJ2P3VpAkVz3jKLkCtezgPozLjQCjLsI1LX_AmuFqlY1FLFPvFuEhUrEvKfqFQ3SzOwpp04O4XsEBnOupukgU6yH6Z7EvhAgeLUSXJdptOtw9C3-V8LGsOFZPRYsw8fM0-ms1dE14sOp9J5EknPPP_0kk8sk3mtpXD3CG39PNK-oWQrw',
  categories_staples: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCobvV5dLL82hQZcD4WdNroHYmlhthU3nytvIIHOZQja2F-3bf0pb4bZ5qMRNlE12W0K-RH3RRuexSltflvGi0uA68-Qa1IAUUWQZ18qeuXolmt-jOtvjbTSZQW4L45iGVqz054PKPYHgV62RdVT0OPOP83U26ibrXbE9wBjFDSgsVjkPuIqPFrVUo8Zxf-Ovc3j3z7aXrRWXwM1RHoCPwSZSYPPQxIzD-TwPLyffAiBTyAq2k4LLNyQw',
  citrus_splash: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcWI1hXE2T_G-DVsVrnRPk6AI75lLmhc-EZk4W7A1aSJBRsEX9-5kE3mKsIx2GYlySG3dvgyeVi6JE7_loVbGLtRE4xvYmcWEwkhAz0DIsfSDlVyJSOpcobnK2UEWDBQFIGKFOixBCMa2uqYrJEuI2eVWRfGZeuKqv23acS5Xk_GhKpS1v7yicaf7kSKgOQ_gMIPfe8wYcZsKxk4dpgF6SowRaxeAarDrndXFQug2XK7iVFoREjuN09A'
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
    { name: 'Dairy & Eggs', slug: 'dairy-eggs', icon: 'egg_alt', isFeatured: true, image: IMAGES.milk },
    { name: 'Bakery', slug: 'bakery', icon: 'bakery_dining', isFeatured: true, image: IMAGES.sourdough },
    { name: 'Meat & Seafood', slug: 'meat-seafood', icon: 'set_meal', isFeatured: true, image: IMAGES.categories_staples },
    { name: 'Pantry Staples', slug: 'pantry-staples', icon: 'store', isFeatured: true, image: IMAGES.categories_staples }
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await Category.create(cat);
    categories[cat.slug] = created;
  }
  console.log('Categories seeded.');

  // Create 100+ Products Programmatically
  const products = [];

  const addProduct = (catSlug, details) => {
    products.push({
      category: categories[catSlug]._id,
      ...details,
      inventory: details.inventory || 150,
      rating: details.rating || (4 + Math.random()).toFixed(1),
      numReviews: details.numReviews || Math.floor(Math.random() * 200) + 10,
    });
  };

  // 1. Fruits Category
  addProduct('fruits', {
    title: 'Organic Gala Apples',
    description: 'Our Organic Gala Apples are hand-picked from certified organic orchards. Known for their mild, sweet flavor and crisp texture, they are perfect for snacking, salads, or baking.',
    price: 4.99,
    unit: 'lb',
    images: [IMAGES.gala_apple, IMAGES.apples],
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
    title: 'Organic Bananas (Bunch)',
    description: 'A bunch of sweet, potassium-rich organic bananas. Harvested at optimal ripeness to guarantee maximum flavor and nutrition.',
    price: 1.99,
    unit: 'bunch',
    images: [IMAGES.bananas],
    isOrganic: true,
    nutritionFacts: [
      { name: 'Calories', value: '105' },
      { name: 'Total Fat', value: '0.4g' },
      { name: 'Total Carbs', value: '27g' },
      { name: 'Dietary Fiber', value: '3g' }
    ]
  });

  // Programmatic generic fruits
  const genericFruits = ['Strawberries', 'Blueberries', 'Red Grapes', 'Mangoes', 'Pineapples', 'Oranges', 'Peaches', 'Watermelon', 'Avocados', 'Lemons', 'Limes', 'Pears', 'Raspberries', 'Blackberries', 'Cherries', 'Plums', 'Kiwi'];
  genericFruits.forEach((fruit, idx) => {
    addProduct('fruits', {
      title: `Organic ${fruit}`,
      description: `Premium quality fresh organic ${fruit.toLowerCase()} sourced from local farm cooperatives. Perfect for healthy smoothies or eating raw.`,
      price: parseFloat((2.5 + Math.random() * 5).toFixed(2)),
      unit: idx % 2 === 0 ? 'lb' : 'pack',
      images: [IMAGES.categories_fruits],
      isOrganic: true,
      nutritionFacts: [
        { name: 'Calories', value: `${Math.floor(40 + Math.random() * 60)}` },
        { name: 'Sugars', value: '12g' }
      ]
    });
  });

  // 2. Vegetables Category
  const vegetables = ['Broccoli', 'Carrots', 'Spinach Bag', 'Romaine Lettuce', 'Red Onions', 'Garlic Bulbs', 'Cherry Tomatoes', 'Cucumbers', 'Zucchini', 'Bell Peppers', 'Sweet Potatoes', 'Russet Potatoes', 'Celery Sticks', 'Asparagus', 'Kale', 'Mushrooms', 'Brussel Sprouts', 'Cauliflower'];
  vegetables.forEach((veg, idx) => {
    addProduct('vegetables', {
      title: idx % 3 === 0 ? `Organic ${veg}` : veg,
      description: `Freshly harvested crisp ${veg.toLowerCase()} containing essential nutrients. Store in refrigerator to retain crisp freshness.`,
      price: parseFloat((1.2 + Math.random() * 3).toFixed(2)),
      unit: idx % 2 === 0 ? 'lb' : 'bunch',
      images: [IMAGES.citrus_splash],
      isOrganic: idx % 3 === 0,
      nutritionFacts: [
        { name: 'Calories', value: `${Math.floor(20 + Math.random() * 30)}` },
        { name: 'Fiber', value: '2.5g' }
      ]
    });
  });

  // 3. Dairy & Eggs
  addProduct('dairy-eggs', {
    title: 'Farm Fresh Whole Milk (1L)',
    description: 'Cold, premium pasteurized whole milk in a traditional glass bottle. Rich, creamy, and loaded with Calcium and Vitamin D.',
    price: 2.99,
    unit: 'bottle',
    images: [IMAGES.milk],
    isOrganic: true,
    isWeeklyOffer: true,
    offerPrice: 2.49,
    nutritionFacts: [
      { name: 'Calories', value: '150' },
      { name: 'Total Fat', value: '8g' },
      { name: 'Protein', value: '8g' }
    ]
  });

  const dairyItems = ['Organic Cage-Free Brown Eggs (Dozen)', 'Salted Butter (8oz)', 'Greek Yogurt Plain', 'Cheddar Cheese Block', 'Sour Cream (16oz)', 'Heavy Whipping Cream', 'Almond Milk Unsweetened', 'Cottage Cheese', 'Mozzarella Shredded Cheese', 'Brie Cheese', 'Cream Cheese', 'Organic Egg Whites', 'Oat Milk Creamer', 'Feta Cheese Crumbles', 'Swiss Cheese Slices', 'Provolone Cheese'];
  dairyItems.forEach((item, idx) => {
    addProduct('dairy-eggs', {
      title: item,
      description: `Delicious high-quality dairy product sourced from local pastures. Essential ingredient for breakfasts and desserts.`,
      price: parseFloat((2.0 + Math.random() * 6).toFixed(2)),
      unit: 'pack',
      images: [IMAGES.milk],
      isOrganic: idx % 4 === 0,
    });
  });

  // 4. Bakery
  addProduct('bakery', {
    title: 'Artisan Sourdough Loaf',
    description: 'Freshly baked sourdough bread loaf with a perfectly scored crusty exterior and soft, airy crumb inside. Made from organic stoneground flour.',
    price: 5.99,
    unit: 'loaf',
    images: [IMAGES.sourdough],
    isOrganic: true,
    isWeeklyOffer: true,
    offerPrice: 4.50,
  });

  const bakeryItems = ['Whole Wheat Bread', 'Butter Croissants (4-pack)', 'Brioche Hamburger Buns', 'Chocolate Chip Muffins', 'Gluten-Free White Bread', 'Bagels Plain (6-pack)', 'Cinnamon Rolls', 'Pita Bread Pocket', 'Flour Tortillas (8-pack)', 'Blueberry Scones', 'Bagel Everything', 'Apple Turnover', 'English Muffins', 'Garlic Bread Baguette', 'Dinner Rolls Pack'];
  bakeryItems.forEach((item, idx) => {
    addProduct('bakery', {
      title: item,
      description: `Delicious bakery goods baked fresh daily in our in-house stone ovens. Perfect for sandwiches, breakfast, or snacking.`,
      price: parseFloat((1.99 + Math.random() * 4).toFixed(2)),
      unit: 'pack',
      images: [IMAGES.sourdough],
    });
  });

  // 5. Meat & Seafood
  const meats = ['Organic Chicken Breast', 'Grass-Fed Ribeye Steak', 'Ground Beef 85/15', 'Fresh Atlantic Salmon Fillet', 'Pork Chops Bone-In', 'Turkey Bacon', 'Raw Peeled Shrimp', 'Sweet Italian Sausage', 'Lean Ground Turkey', 'Sliced Black Forest Ham', 'Cod Fillets', 'Lamb Chops', 'Beef Sirloin Roast', 'Organic Chicken Wings', 'Smoked Salmon Pack'];
  meats.forEach((meat, idx) => {
    addProduct('meat-seafood', {
      title: meat,
      description: `High-quality fresh cut of ${meat.toLowerCase()} sourced responsibly. Rich in high-grade protein and natural flavor.`,
      price: parseFloat((5.99 + Math.random() * 15).toFixed(2)),
      unit: 'lb',
      images: [IMAGES.categories_staples],
      isOrganic: idx % 3 === 0,
    });
  });

  // 6. Pantry Staples
  const pantry = ['Organic Olive Oil (500ml)', 'Pure Maple Syrup', 'Organic Quinoa (1lb)', 'Brown Rice (2lb)', 'Peanut Butter Creamy', 'Organic Rolled Oats', 'Granola Honey Almond', 'Ground Coffee Dark Roast', 'English Breakfast Tea Bags', 'Sea Salt Grinder', 'Black Pepper Whole', 'Canned Garbanzo Beans', 'Organic Tomato Paste', 'Apple Cider Vinegar', 'Marinara Pasta Sauce', 'Spaghetti Pasta Pack', 'Raw Honey', 'Mixed Nuts Roasted', 'Popcorn Kernels Bag', 'Dark Chocolate Bar'];
  pantry.forEach((staple, idx) => {
    addProduct('pantry-staples', {
      title: staple,
      description: `Essential pantry item. Keep stocked in your kitchen to prepare delicious homemade family recipes.`,
      price: parseFloat((1.5 + Math.random() * 8).toFixed(2)),
      unit: idx % 2 === 0 ? 'jar' : 'pack',
      images: [IMAGES.categories_staples],
      isOrganic: idx % 4 === 0,
    });
  });

  // Total products will be ~ 17 + 18 + 17 + 16 + 15 + 20 = 103 products! Excellent!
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
  const bananasItem = createdProducts.find(p => p.title === 'Organic Bananas (Bunch)');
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
