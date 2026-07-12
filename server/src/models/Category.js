import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    icon: {
      type: String, // name of Material Symbol or class
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    image: {
      type: String, // image URL from Stitch
    }
  },
  {
    timestamps: true,
  }
);

const Category = mongoose.model('Category', categorySchema);
export default Category;
