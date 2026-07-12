import mongoose from 'mongoose';

const nutritionFactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: String, required: true },
});

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true, // e.g. "lb", "piece", "1L", "pack"
      default: "lb",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    images: {
      type: [String],
      required: true,
    },
    inventory: {
      type: Number,
      required: true,
      default: 100,
      min: 0,
    },
    isOrganic: {
      type: Boolean,
      default: false,
    },
    isWeeklyOffer: {
      type: Boolean,
      default: false,
    },
    offerPrice: {
      type: Number,
      min: 0,
    },
    nutritionFacts: [nutritionFactSchema],
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);

// Search indexes
productSchema.index({ title: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
