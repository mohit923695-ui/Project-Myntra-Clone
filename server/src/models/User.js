import mongoose from "mongoose";

const refreshSessionSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true },
  expiresAt: { type: Date, required: true }
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  cart: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, quantity: { type: Number, min: 1, default: 1 } }],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  refreshSessions: [refreshSessionSchema]
}, { timestamps: true });

export default mongoose.model("User", userSchema);