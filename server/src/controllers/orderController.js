import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

export const createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod, items, subtotal, deliveryCharge, tax, discount, total, deliverySlot } = req.body;

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    // Generate unique tracking code
    const trackingCode = 'FH-' + Math.random().toString(36).substr(2, 9).toUpperCase();

    // Set estimated delivery to tomorrow
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 1);

    const order = new Order({
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod,
      subtotal,
      deliveryCharge,
      tax,
      discount,
      total,
      deliverySlot: deliverySlot || '',
      paymentStatus: 'Paid', // Assuming success for mock gateway
      orderStatus: 'Order Placed',
      trackingCode,
      estimatedDelivery,
      trackingTimeline: [
        { status: 'Order Placed', description: 'Your order has been received and is being processed.' }
      ]
    });

    const createdOrder = await order.save();

    // Clear user cart
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    // Decrease inventories
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { inventory: -item.quantity }
      });
    }

    res.status(201).json({ success: true, data: createdOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order && (order.user.toString() === req.user._id.toString() || req.user.role === 'admin')) {
      res.json({ success: true, data: order });
    } else {
      res.status(404).json({ success: false, message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Simulate updates for Demo Order Tracking
export const updateOrderTimeline = async (req, res) => {
  const { status, description } = req.body;
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.orderStatus = status;
    order.trackingTimeline.push({ status, description });
    await order.save();

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
