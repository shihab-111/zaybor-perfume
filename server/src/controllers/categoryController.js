import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../middleware/error.js';
import { removeUploaded } from '../middleware/upload.js';

export const listCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ order: 1, name: 1 });
  const counts = await Product.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, categories: categories.map((c) => ({ ...c.toObject(), productCount: map[String(c._id)] || 0 })) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.publicUrl;
  if (data.isActive !== undefined) data.isActive = data.isActive === 'true' || data.isActive === true;
  const category = await Category.create(data);
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) { res.status(404); throw new Error('That category does not exist.'); }
  const { name, description, icon, order, isActive } = req.body;
  if (name) category.name = name;
  if (description !== undefined) category.description = description;
  if (icon) category.icon = icon;
  if (order !== undefined) category.order = Number(order);
  if (isActive !== undefined) category.isActive = isActive === 'true' || isActive === true;
  if (req.file) {
    await removeUploaded(category.image);
    category.image = req.file.publicUrl;
  }
  await category.save();
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) { res.status(404); throw new Error('That category does not exist.'); }
  const count = await Product.countDocuments({ category: category._id });
  if (count > 0) {
    res.status(400);
    throw new Error(`Move or delete the ${count} product(s) in this category first.`);
  }
  await removeUploaded(category.image);
  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted.' });
});
