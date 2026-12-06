import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../middleware/error.js';
import { removeUploaded } from '../middleware/upload.js';

// GET /api/products  (public, with filters)
export const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(48, parseInt(req.query.limit) || 12);
  const { q, category, min, max, sort, featured, inStock } = req.query;

  const filter = { isActive: true };
  if (req.query.includeInactive === 'true' && req.user?.role === 'admin') delete filter.isActive;
  if (q) filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { tags: { $regex: q, $options: 'i' } },
    { brand: { $regex: q, $options: 'i' } }
  ];
  if (category) {
    const cat = await Category.findOne({ $or: [{ slug: category }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }] });
    if (!cat) return res.json({ success: true, products: [], page: 1, pages: 0, total: 0 });
    filter.category = cat._id;
  }
  if (min || max) filter.price = { ...(min && { $gte: Number(min) }), ...(max && { $lte: Number(max) }) };
  if (featured === 'true') filter.isFeatured = true;
  if (inStock === 'true') filter.stock = { $gt: 0 };

  const sortMap = {
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    popular: { sold: -1 },
    rating: { rating: -1 }
  };

  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sortMap[sort] || sortMap.newest).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json({ success: true, products, page, pages: Math.ceil(total / limit), total });
});

// GET /api/products/:slug
export const getProduct = asyncHandler(async (req, res) => {
  const key = req.params.slug;
  const product = await Product.findOne({
    $or: [{ slug: key }, ...(key.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: key }] : [])]
  }).populate('category', 'name slug');
  if (!product) {
    res.status(404);
    throw new Error('That product is no longer available.');
  }
  const related = await Product.find({ category: product.category?._id, _id: { $ne: product._id }, isActive: true }).limit(4);
  res.json({ success: true, product, related });
});

const parseImages = (req) => {
  const uploaded = (req.files || []).map((f) => f.publicUrl);
  let kept = req.body.existingImages || [];
  if (typeof kept === 'string') kept = kept.startsWith('[') ? JSON.parse(kept) : [kept];
  return [...kept, ...uploaded];
};

// POST /api/products (admin)
export const createProduct = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  body.images = parseImages(req);
  if (typeof body.tags === 'string') body.tags = body.tags.split(',').map((t) => t.trim()).filter(Boolean);
  ['isFeatured', 'isActive'].forEach((k) => { if (body[k] !== undefined) body[k] = body[k] === 'true' || body[k] === true; });
  delete body.existingImages;
  const product = await Product.create(body);
  res.status(201).json({ success: true, product });
});

// PUT /api/products/:id (admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('That product does not exist.'); }

  const body = { ...req.body };
  const nextImages = parseImages(req);
  await Promise.all(product.images.filter((img) => !nextImages.includes(img)).map(removeUploaded));
  product.images = nextImages;

  if (typeof body.tags === 'string') body.tags = body.tags.split(',').map((t) => t.trim()).filter(Boolean);
  ['isFeatured', 'isActive'].forEach((k) => { if (body[k] !== undefined) body[k] = body[k] === 'true' || body[k] === true; });
  ['name', 'description', 'brand', 'category', 'price', 'comparePrice', 'stock', 'unit', 'tags', 'isFeatured', 'isActive'].forEach((k) => {
    if (body[k] !== undefined) product[k] = body[k];
  });
  await product.save();
  res.json({ success: true, product });
});

// DELETE /api/products/:id (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('That product does not exist.'); }
  await Promise.all(product.images.map(removeUploaded));
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted.' });
});
