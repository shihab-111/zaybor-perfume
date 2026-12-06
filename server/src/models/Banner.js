import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    image: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Shop now' },
    ctaLink: { type: String, default: '/shop' },
    placement: { type: String, enum: ['hero', 'strip'], default: 'hero' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model('Banner', bannerSchema);
