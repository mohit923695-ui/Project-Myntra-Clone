import { Router } from "express";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);
router.patch("/me", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 60) return res.status(400).json({ message: "Name must be 1–60 characters" });
    const user = await User.findByIdAndUpdate(req.userId, { name }, { new: true });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});
router.get("/me/cart", async (req, res, next) => {
  try { const user = await User.findById(req.userId).populate("cart.product"); res.json({ cart: user.cart }); }
  catch (error) { next(error); }
});
router.put("/me/cart", async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    if (!await Product.exists({ _id: productId })) return res.status(404).json({ message: "Product not found" });
    const user = await User.findById(req.userId);
    const item = user.cart.find(row => row.product.toString() === productId);
    if (quantity <= 0) user.cart = user.cart.filter(row => row.product.toString() !== productId);
    else if (item) item.quantity = Math.min(20, Math.max(1, Number(quantity) || 1));
    else user.cart.push({ product: productId, quantity: Math.min(20, Math.max(1, Number(quantity) || 1)) });
    await user.save(); await user.populate("cart.product"); res.json({ cart: user.cart });
  } catch (error) { next(error); }
});
router.get("/me/wishlist", async (req, res, next) => {
  try { const user = await User.findById(req.userId).populate("wishlist"); res.json({ wishlist: user.wishlist }); }
  catch (error) { next(error); }
});
router.put("/me/wishlist", async (req, res, next) => {
  try {
    const { productId, saved } = req.body;
    if (!await Product.exists({ _id: productId })) return res.status(404).json({ message: "Product not found" });
    const user = await User.findById(req.userId);
    const exists = user.wishlist.some(id => id.toString() === productId);
    if (saved && !exists) user.wishlist.push(productId);
    if (!saved) user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    await user.save(); await user.populate("wishlist"); res.json({ wishlist: user.wishlist });
  } catch (error) { next(error); }
});
export default router;