import Banner from '../models/Banner.js';
import { asyncHandler } from '../middleware/error.js';
import { removeUploaded } from '../middleware/upload.js';

export const listBanners = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const banners = await Banner.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, banners });
});

export const createBanner = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.publicUrl;
  if (data.isActive !== undefined) data.isActive = data.isActive === 'true' || data.isActive === true;
  const banner = await Banner.create(data);
  res.status(201).json({ success: true, banner });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) { res.status(404); throw new Error('That banner does not exist.'); }
  ['title', 'subtitle', 'ctaLabel', 'ctaLink', 'placement'].forEach((k) => {
    if (req.body[k] !== undefined) banner[k] = req.body[k];
  });
  if (req.body.order !== undefined) banner.order = Number(req.body.order);
  if (req.body.isActive !== undefined) banner.isActive = req.body.isActive === 'true' || req.body.isActive === true;
  if (req.file) {
    await removeUploaded(banner.image);
    banner.image = req.file.publicUrl;
  }
  await banner.save();
  res.json({ success: true, banner });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) { res.status(404); throw new Error('That banner does not exist.'); }
  await removeUploaded(banner.image);
  await banner.deleteOne();
  res.json({ success: true, message: 'Banner deleted.' });
});
