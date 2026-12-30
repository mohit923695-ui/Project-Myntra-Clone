import "dotenv/config";
import { connectDB } from "./config/db.js";
import Product from "./models/Product.js";

const products = [
  ["Roadster","Men","Men's casual cotton shirt",899,1599,"https://images.unsplash.com/photo-1603252109303-2751441dd157?w=700"],
  ["Anouk","Women","Printed kurta set",1299,2499,"https://images.unsplash.com/photo-1583391733956-6c78276477e8?w=700"],
  ["HRX","Men","Training running shoes",1799,2999,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"],
  ["DressBerry","Women","Everyday shoulder bag",1199,1999,"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700"],
  ["HERE&NOW","Men","Classic denim jacket",1899,3299,"https://images.unsplash.com/photo-1529339944280-9a37d390c1a8?w=700"],
  ["MANGO","Women","Minimal summer dress",2199,3999,"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=700"],
  ["Puma","Footwear","Unisex sports sneakers",2499,4999,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"],
  ["Sangria","Women","Ethnic festive wear",1599,2899,"https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700"]
].map(([brand,category,title,price,originalPrice,image]) => ({ brand,category,title,price,originalPrice,image,description:"A versatile wardrobe essential. See product details before ordering." }));

await connectDB();
await Product.deleteMany({});
await Product.insertMany(products);
console.log(`Seeded ${products.length} products`);
process.exit(0);