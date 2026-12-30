import { Router } from "express";
import Product from "../models/Product.js";

const router = Router();
const escapeRegex = value => {
  const special = new Set("\\^$.*+?()[]{}|");
  return [...String(value)].map(char => special.has(char) ? `\\${char}` : char).join("");
};

router.get("/", async (req, res, next) => {
  try {
    const { search = "", category = "" } = req.query;
    const filter = {};
    if (category && category !== "All") filter.category = String(category);
    if (search) {
      const term = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: term }, { brand: term }];
    }
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ products });
  } catch (error) { next(error); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ product });
  } catch (error) { next(error); }
});
export default router;