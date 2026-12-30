import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  brand: { type: String, required: true },
  category: { type: String, required: true, index: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  image: { type: String, required: true },
  rating: { type: Number, min: 0, max: 5, default: 4.2 },
  stock: { type: Number, min: 0, default: 20 }
}, { timestamps: true });

export default mongoose.model("Product", productSchema);