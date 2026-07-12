import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  title: String,
  price: Number,
  quantity: Number,
  image: String,
});

const timelineEventSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Order Placed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'],
    required: true,
  },
  description: String,
  timestamp: {
    type: Date,
    default: Date.now,
  }
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [orderItemSchema],
    shippingAddress: {
      name: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    paymentMethod: {
      cardType: String,
      last4: String,
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    orderStatus: {
      type: String,
      enum: ['Order Placed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'],
      default: 'Order Placed',
    },
    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true, default: 0 },
    tax: { type: Number, required: true, default: 0 },
    discount: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true },
    trackingTimeline: [timelineEventSchema],
    trackingCode: { type: String, required: true, unique: true },
    estimatedDelivery: Date,
    deliverySlot: { type: String, default: '' }
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
