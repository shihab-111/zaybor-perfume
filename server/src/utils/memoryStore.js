import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import slugify from 'slugify';
import { getJwtSecret, signToken, sendTokenCookie, publicUser } from './token.js';
import { upload, processUploads } from '../middleware/upload.js';
import { ORDER_STATUSES } from '../models/Order.js';

const newId = () => crypto.randomBytes(12).toString('hex');

const seedCategories = [
  { name: 'Oud & Woods', icon: 'Flame', order: 1, image: '/images/perfume_oud_velvet_1796572569512.jpg', description: 'Resinous aged agarwood, smoked cedar, and saffron extraits.' },
  { name: 'Floral & Rose', icon: 'Sparkles', order: 2, image: '/images/perfume_rose_crimson_1796572568988.jpg', description: 'Velvety damask rose, dark peony, and spiced pink pepper.' },
  { name: 'Amber & Musk', icon: 'Droplets', order: 3, image: '/images/perfume_amber_elixir_1796572570674.jpg', description: 'Warm benzoin, toasted tonka bean, and luminous skin musks.' },
  { name: 'Extrait & Attar', icon: 'Crown', order: 4, image: '/images/perfume_hero_noir_1796572568246.jpg', description: 'High-concentration pure perfume oils and nocturnal extraits.' },
  { name: 'Discovery Sets', icon: 'Package', order: 5, image: '/images/perfume_discovery_set_1796572570125.jpg', description: 'Curated velvet coffrets to wear and test on skin.' }
];

const state = (() => {
  const now = new Date();
  const categories = seedCategories.map((c) => ({
    _id: newId(),
    ...c,
    slug: slugify(c.name, { lower: true, strict: true }),
    isActive: true,
    createdAt: now,
    updatedAt: now
  }));
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  const rawProducts = [
    {
      name: 'Velvet Oud',
      category: catByName['Oud & Woods'],
      price: 4850,
      comparePrice: 5400,
      stock: 28,
      unit: '50 ml',
      brand: 'Zaybor Atelier',
      images: ['/images/perfume_oud_velvet_1796572569512.jpg'],
      tags: ['oud', 'saffron', 'woody', 'extrait', 'burgundy'],
      isFeatured: true,
      description: 'Top: Black Saffron & Cardamom. Heart: Aged Assam Oud. Base: Smoked Labdanum & Guaiac Wood. 32% oil concentration.'
    },
    {
      name: 'Frost Iris',
      category: catByName['Floral & Rose'],
      price: 3850,
      comparePrice: 4300,
      stock: 32,
      unit: '50 ml',
      brand: 'Maison Zaybor',
      images: ['/images/perfume_hero_noir_1796572568246.jpg'],
      tags: ['iris', 'musk', 'floral', 'glacier'],
      isFeatured: true,
      description: 'Top: Frosted Bergamot & Aldehydes. Heart: Florentine Orris Butter. Base: White Cedar & Cashmere Musk. 28% oil concentration.'
    },
    {
      name: 'Azure Vetiver',
      category: catByName['Oud & Woods'],
      price: 3600,
      comparePrice: 4050,
      stock: 30,
      unit: '50 ml',
      brand: 'Zaybor Atelier',
      images: ['/images/perfume_amber_elixir_1796572570674.jpg'],
      tags: ['vetiver', 'marine', 'woody', 'aqua'],
      isFeatured: true,
      description: 'Top: Sea Salt & Petitgrain. Heart: Haitian Vetiver Root. Base: Driftwood & Mineral Ambergris. 28% oil concentration.'
    },
    {
      name: 'Moss Cedar',
      category: catByName['Oud & Woods'],
      price: 3950,
      stock: 26,
      unit: '50 ml',
      brand: 'Zaybor Atelier',
      images: ['/images/perfume_oud_velvet_1796572569512.jpg'],
      tags: ['moss', 'cedar', 'sandalwood', 'olive'],
      description: 'Top: Crushed Cypress & Cardamom. Heart: Oakmoss & Atlas Cedar. Base: Mysore Sandalwood & Patchouli. 30% oil concentration.'
    },
    {
      name: 'Citron Noir',
      category: catByName['Extrait & Attar'],
      price: 4400,
      comparePrice: 4950,
      stock: 22,
      unit: '50 ml',
      brand: 'Zaybor Atelier',
      images: ['/images/perfume_hero_noir_1796572568246.jpg'],
      tags: ['yuzu', 'incense', 'smoke', 'volt'],
      isFeatured: true,
      description: 'Top: Electric Yuzu & Black Pepper. Heart: Charred Elemi Resin. Base: Smoked Birch & Dark Vetiver. 32% oil concentration.'
    },
    {
      name: 'Dune Amber',
      category: catByName['Amber & Musk'],
      price: 4100,
      stock: 25,
      unit: '50 ml',
      brand: 'Maison Zaybor',
      images: ['/images/perfume_amber_elixir_1796572570674.jpg'],
      tags: ['amber', 'sand', 'warm', 'sandstone'],
      description: 'Top: Spiced Nutmeg & Saffron. Heart: Warm Desert Myrrh. Base: Benzoin Resin & Toasted Tonka. 30% oil concentration.'
    },
    {
      name: 'Saffron Bloom',
      category: catByName['Amber & Musk'],
      price: 3950,
      comparePrice: 4450,
      stock: 29,
      unit: '50 ml',
      brand: 'Maison Zaybor',
      images: ['/images/perfume_rose_crimson_1796572568988.jpg'],
      tags: ['saffron', 'coral', 'honey', 'amber'],
      description: 'Top: Red Saffron & Blood Orange. Heart: Jasmine Sambac. Base: Wildflower Honey & Warm Amber. 28% oil concentration.'
    },
    {
      name: 'Damask Rose',
      category: catByName['Floral & Rose'],
      price: 3900,
      comparePrice: 4400,
      stock: 35,
      unit: '50 ml',
      brand: 'Maison Zaybor',
      images: ['/images/perfume_rose_crimson_1796572568988.jpg'],
      tags: ['rose', 'floral', 'patchouli'],
      isFeatured: true,
      description: 'Top: Crushed Pink Pepper & Bergamot. Heart: Turkish Damask Rose. Base: Velvet Patchouli & Cashmere Musk. 30% oil concentration.'
    },
    {
      name: 'Ambre Elixir',
      category: catByName['Amber & Musk'],
      price: 4250,
      comparePrice: 4750,
      stock: 24,
      unit: '50 ml',
      brand: 'Maison Zaybor',
      images: ['/images/perfume_amber_elixir_1796572570674.jpg'],
      tags: ['amber', 'tonka', 'warm', 'ember'],
      isFeatured: true,
      description: 'Top: Spiced Mandarin & Clove. Heart: Golden Labdanum Resin. Base: Roasted Tonka Bean & White Suede. 32% oil concentration.'
    },
    {
      name: 'Iris Minuit',
      category: catByName['Floral & Rose'],
      price: 3450,
      comparePrice: 3850,
      stock: 38,
      unit: '50 ml',
      brand: 'Maison Zaybor',
      images: ['/images/perfume_discovery_set_1796572570125.jpg'],
      tags: ['lavender', 'iris', 'vanilla', 'peony'],
      description: 'Top: Wild Lavender & Morello Cherry. Heart: Velvet Peony & Iris. Base: Bourbon Vanilla & Soft Musk. 28% oil concentration.'
    },
    {
      name: 'Nocturne Attar',
      category: catByName['Extrait & Attar'],
      price: 5600,
      comparePrice: 6200,
      stock: 19,
      unit: '100 ml',
      brand: 'Sylhet Reserve',
      images: ['/images/perfume_hero_noir_1796572568246.jpg'],
      tags: ['plum', 'incense', 'attar', 'nocturnal'],
      isFeatured: true,
      description: 'Top: Roasted Black Plum & Clove. Heart: Frankincense Tears. Base: Black Vanilla, Musk & Agarwood. 35% pure extrait oil.'
    },
    {
      name: 'Atelier Coffret',
      category: catByName['Discovery Sets'],
      price: 1650,
      comparePrice: 1950,
      stock: 45,
      unit: '5 × 2 ml set',
      brand: 'Zaybor Atelier',
      images: ['/images/perfume_discovery_set_1796572570125.jpg'],
      tags: ['discovery', 'sample', 'gift', 'vials'],
      isFeatured: true,
      description: 'Five signature 2 ml glass atomizers housed in our burgundy velvet box. Includes a ৳500 credit toward your next full flacon.'
    }
  ];

  const products = rawProducts.map((p, idx) => ({
    _id: newId(),
    slug: slugify(p.name, { lower: true, strict: true }),
    comparePrice: 0,
    images: [],
    tags: [],
    rating: 4.8,
    numReviews: 0,
    sold: 24 - idx,
    isFeatured: false,
    isActive: true,
    createdAt: new Date(now.getTime() - idx * 60000),
    updatedAt: now,
    ...p
  }));

  const banners = [
    {
      _id: newId(),
      title: 'Signature scents, bottled in shadow',
      subtitle: 'Small-batch extraits, aged Assam oud, and velvety damask rose — crafted to linger from dusk till dawn.',
      image: '/images/perfume_hero_noir_1796572568246.jpg',
      ctaLabel: 'Explore fragrances',
      ctaLink: '/shop',
      placement: 'hero',
      order: 1,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      _id: newId(),
      title: 'Sample five extraits before choosing',
      subtitle: 'Order the Atelier Velvet Discovery Coffret with complimentary Dhaka delivery over ৳2,000.',
      image: '/images/perfume_discovery_set_1796572570125.jpg',
      ctaLabel: 'Shop discovery sets',
      ctaLink: '/shop?category=discovery-sets',
      placement: 'hero',
      order: 2,
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ];

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@arcanemart.com').toLowerCase();
  const adminPasswordHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'Admin@12345', 10);
  const users = [
    {
      _id: newId(),
      name: process.env.ADMIN_NAME || 'Store Admin',
      email: adminEmail,
      phone: '',
      password: adminPasswordHash,
      role: 'admin',
      addresses: [],
      isBlocked: false,
      createdAt: now,
      updatedAt: now
    }
  ];

  return {
    categories,
    products,
    banners,
    users,
    carts: new Map(), // userId -> [{ product, qty }]
    orders: []
  };
})();

const populateCategory = (product) => {
  const cat = state.categories.find((c) => c._id === product.category);
  return {
    ...product,
    category: cat ? { _id: cat._id, name: cat.name, slug: cat.slug } : null
  };
};

const readToken = (req) => {
  if (req.cookies?.token) return req.cookies.token;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.split(' ')[1];
  return null;
};

const memProtect = (req, res, next) => {
  const token = readToken(req);
  if (!token) return res.status(401).json({ success: false, message: 'Sign in to continue.' });
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = state.users.find((u) => u._id === decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'This account no longer exists.' });
    if (user.isBlocked) return res.status(403).json({ success: false, message: 'This account is suspended. Contact support.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Your session is invalid. Sign in again.' });
  }
};

const memOptionalAuth = (req, res, next) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = state.users.find((u) => u._id === decoded.id);
    if (user && !user.isBlocked) req.user = user;
  } catch { /* guest */ }
  next();
};

const memAdminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access only.' });
  next();
};

const shapeCart = (userId) => {
  const raw = state.carts.get(userId) || [];
  const items = raw
    .map((line) => {
      const p = state.products.find((prod) => prod._id === line.product && prod.isActive);
      if (!p) return null;
      return {
        product: p._id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        comparePrice: p.comparePrice,
        image: p.images?.[0] || '',
        stock: p.stock,
        unit: p.unit,
        qty: Math.min(line.qty, p.stock || line.qty)
      };
    })
    .filter(Boolean);
  return { items, itemsTotal: items.reduce((s, i) => s + i.price * i.qty, 0) };
};

const shippingFor = (itemsTotal, zone) => {
  const inside = Number(process.env.SHIPPING_INSIDE_DHAKA || 60);
  const outside = Number(process.env.SHIPPING_OUTSIDE_DHAKA || 140);
  const free = Number(process.env.FREE_SHIPPING_OVER || 2000);
  if (itemsTotal >= free) return 0;
  return zone === 'outside_dhaka' ? outside : inside;
};

const parseImages = (req) => {
  const uploaded = (req.files || []).map((f) => f.publicUrl);
  let kept = req.body.existingImages || [];
  if (typeof kept === 'string') {
    try {
      kept = kept.startsWith('[') ? JSON.parse(kept) : [kept];
    } catch {
      kept = [kept];
    }
  }
  return [...kept, ...uploaded];
};

const uniqueProductSlug = (name, excludeId = null) => {
  const base = slugify(name, { lower: true, strict: true }) || 'product';
  let slug = base;
  let n = 1;
  while (state.products.some((p) => p.slug === slug && p._id !== excludeId)) {
    slug = `${base}-${n++}`;
  }
  return slug;
};

export const createMemoryRouter = () => {
  const router = express.Router();

  // ---- Auth ----
  router.post('/auth/register', async (req, res) => {
    const { name, email, password, phone } = req.body || {};
    if (!name || name.trim().length < 2) return res.status(400).json({ success: false, message: 'Enter your full name.' });
    if (!email || !String(email).includes('@')) return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
    if (!password || password.length < 8) return res.status(400).json({ success: false, message: 'Use at least 8 characters for your password.' });

    const normEmail = String(email).toLowerCase().trim();
    if (state.users.some((u) => u.email === normEmail)) {
      return res.status(409).json({ success: false, message: 'An account already uses that email. Sign in instead.' });
    }
    const now = new Date();
    const user = {
      _id: newId(),
      name: name.trim(),
      email: normEmail,
      phone: phone || '',
      password: await bcrypt.hash(password, 10),
      role: 'user',
      addresses: [],
      isBlocked: false,
      createdAt: now,
      updatedAt: now
    };
    state.users.push(user);
    const token = signToken(user._id);
    sendTokenCookie(res, token);
    res.status(201).json({ success: true, token, user: publicUser(user) });
  });

  router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body || {};
    const user = state.users.find((u) => u.email === String(email || '').toLowerCase().trim());
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    }
    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'This account is suspended. Contact support.' });
    }
    user.lastLoginAt = new Date();
    const token = signToken(user._id);
    sendTokenCookie(res, token);
    res.json({ success: true, token, user: publicUser(user) });
  });

  router.post('/auth/logout', (req, res) => {
    res.clearCookie('token', { path: '/' });
    res.json({ success: true, message: 'Signed out.' });
  });

  router.get('/auth/me', memProtect, (req, res) => {
    res.json({ success: true, user: publicUser(req.user) });
  });

  router.put('/auth/profile', memProtect, async (req, res) => {
    const { name, phone, email, currentPassword, newPassword } = req.body || {};
    if (name) req.user.name = name;
    if (phone !== undefined) req.user.phone = phone;
    if (email && email.toLowerCase() !== req.user.email) {
      if (state.users.some((u) => u.email === email.toLowerCase() && u._id !== req.user._id)) {
        return res.status(409).json({ success: false, message: 'That email is already in use.' });
      }
      req.user.email = email.toLowerCase();
    }
    if (newPassword) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, req.user.password))) {
        return res.status(400).json({ success: false, message: 'Your current password is incorrect.' });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
      }
      req.user.password = await bcrypt.hash(newPassword, 10);
    }
    res.json({ success: true, user: publicUser(req.user) });
  });

  router.post('/auth/addresses', memProtect, (req, res) => {
    const addr = { _id: newId(), ...req.body };
    if (addr.isDefault) req.user.addresses.forEach((a) => (a.isDefault = false));
    if (req.user.addresses.length === 0) addr.isDefault = true;
    req.user.addresses.push(addr);
    res.status(201).json({ success: true, addresses: req.user.addresses });
  });

  router.delete('/auth/addresses/:id', memProtect, (req, res) => {
    req.user.addresses = req.user.addresses.filter((a) => a._id !== req.params.id);
    res.json({ success: true, addresses: req.user.addresses });
  });

  router.post('/auth/merge-cart', memProtect, (req, res) => {
    const incoming = Array.isArray(req.body?.items) ? req.body.items : [];
    const cart = state.carts.get(req.user._id) || [];
    incoming.forEach(({ product, qty }) => {
      const found = cart.find((i) => i.product === String(product));
      if (found) found.qty = Math.max(found.qty, Number(qty) || 1);
      else cart.push({ product: String(product), qty: Number(qty) || 1 });
    });
    state.carts.set(req.user._id, cart);
    res.json({ success: true, message: 'Cart merged.' });
  });

  // ---- Categories ----
  router.get('/categories', (req, res) => {
    const list = (req.query.all === 'true' ? state.categories : state.categories.filter((c) => c.isActive))
      .slice()
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
      .map((c) => ({
        ...c,
        productCount: state.products.filter((p) => p.isActive && p.category === c._id).length
      }));
    res.json({ success: true, categories: list });
  });

  router.post('/categories', memProtect, memAdminOnly, upload.single('image'), processUploads, (req, res) => {
    const data = req.body || {};
    if (!data.name) return res.status(400).json({ success: false, message: 'Category name is required.' });
    const now = new Date();
    const cat = {
      _id: newId(),
      name: data.name.trim(),
      slug: slugify(data.name, { lower: true, strict: true }),
      description: data.description || '',
      image: req.file?.publicUrl || '',
      icon: data.icon || 'ShoppingBasket',
      order: Number(data.order || 0),
      isActive: data.isActive === undefined ? true : data.isActive === 'true' || data.isActive === true,
      createdAt: now,
      updatedAt: now
    };
    state.categories.push(cat);
    res.status(201).json({ success: true, category: cat });
  });

  router.put('/categories/:id', memProtect, memAdminOnly, upload.single('image'), processUploads, (req, res) => {
    const cat = state.categories.find((c) => c._id === req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'That category does not exist.' });
    const { name, description, icon, order, isActive } = req.body || {};
    if (name) {
      cat.name = name;
      cat.slug = slugify(name, { lower: true, strict: true });
    }
    if (description !== undefined) cat.description = description;
    if (icon) cat.icon = icon;
    if (order !== undefined) cat.order = Number(order);
    if (isActive !== undefined) cat.isActive = isActive === 'true' || isActive === true;
    if (req.file) cat.image = req.file.publicUrl;
    cat.updatedAt = new Date();
    res.json({ success: true, category: cat });
  });

  router.delete('/categories/:id', memProtect, memAdminOnly, (req, res) => {
    const idx = state.categories.findIndex((c) => c._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'That category does not exist.' });
    const count = state.products.filter((p) => p.category === req.params.id).length;
    if (count > 0) return res.status(400).json({ success: false, message: `Move or delete the ${count} product(s) in this category first.` });
    state.categories.splice(idx, 1);
    res.json({ success: true, message: 'Category deleted.' });
  });

  // ---- Banners ----
  router.get('/banners', (req, res) => {
    const banners = (req.query.all === 'true' ? state.banners : state.banners.filter((b) => b.isActive))
      .slice()
      .sort((a, b) => a.order - b.order || new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, banners });
  });

  router.post('/banners', memProtect, memAdminOnly, upload.single('image'), processUploads, (req, res) => {
    const data = req.body || {};
    const now = new Date();
    const banner = {
      _id: newId(),
      title: data.title || 'New banner',
      subtitle: data.subtitle || '',
      image: req.file?.publicUrl || '',
      ctaLabel: data.ctaLabel || 'Shop now',
      ctaLink: data.ctaLink || '/shop',
      placement: data.placement || 'hero',
      order: Number(data.order || 0),
      isActive: data.isActive === undefined ? true : data.isActive === 'true' || data.isActive === true,
      createdAt: now,
      updatedAt: now
    };
    state.banners.push(banner);
    res.status(201).json({ success: true, banner });
  });

  router.put('/banners/:id', memProtect, memAdminOnly, upload.single('image'), processUploads, (req, res) => {
    const banner = state.banners.find((b) => b._id === req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'That banner does not exist.' });
    ['title', 'subtitle', 'ctaLabel', 'ctaLink', 'placement'].forEach((k) => {
      if (req.body?.[k] !== undefined) banner[k] = req.body[k];
    });
    if (req.body?.order !== undefined) banner.order = Number(req.body.order);
    if (req.body?.isActive !== undefined) banner.isActive = req.body.isActive === 'true' || req.body.isActive === true;
    if (req.file) banner.image = req.file.publicUrl;
    banner.updatedAt = new Date();
    res.json({ success: true, banner });
  });

  router.delete('/banners/:id', memProtect, memAdminOnly, (req, res) => {
    const idx = state.banners.findIndex((b) => b._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'That banner does not exist.' });
    state.banners.splice(idx, 1);
    res.json({ success: true, message: 'Banner deleted.' });
  });

  // ---- Products ----
  router.get('/products', memOptionalAuth, (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, parseInt(req.query.limit, 10) || 12);
    const { q, category, min, max, sort, featured, inStock, includeInactive } = req.query;

    let list = state.products.slice();
    if (!(includeInactive === 'true' && req.user?.role === 'admin')) {
      list = list.filter((p) => p.isActive);
    }
    if (q) {
      const needle = String(q).toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          (p.brand || '').toLowerCase().includes(needle) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(needle))
      );
    }
    if (category) {
      const cat = state.categories.find((c) => c.slug === category || c._id === category);
      if (!cat) return res.json({ success: true, products: [], page: 1, pages: 0, total: 0 });
      list = list.filter((p) => p.category === cat._id);
    }
    if (min) list = list.filter((p) => p.price >= Number(min));
    if (max) list = list.filter((p) => p.price <= Number(max));
    if (featured === 'true') list = list.filter((p) => p.isFeatured);
    if (inStock === 'true') list = list.filter((p) => p.stock > 0);

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'popular') list.sort((a, b) => b.sold - a.sold);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = list.length;
    const sliced = list.slice((page - 1) * limit, page * limit).map(populateCategory);
    res.json({ success: true, products: sliced, page, pages: Math.ceil(total / limit), total });
  });

  router.get('/products/:slug', (req, res) => {
    const key = req.params.slug;
    const product = state.products.find((p) => p.slug === key || p._id === key);
    if (!product) return res.status(404).json({ success: false, message: 'That product is no longer available.' });
    const related = state.products
      .filter((p) => p.category === product.category && p._id !== product._id && p.isActive)
      .slice(0, 4)
      .map(populateCategory);
    res.json({ success: true, product: populateCategory(product), related });
  });

  router.post('/products', memProtect, memAdminOnly, upload.array('images', 6), processUploads, (req, res) => {
    const body = { ...(req.body || {}) };
    if (!body.name) return res.status(400).json({ success: false, message: 'Give the product a name.' });
    if (!body.category) return res.status(400).json({ success: false, message: 'Pick a category.' });
    const now = new Date();
    const product = {
      _id: newId(),
      name: body.name.trim(),
      slug: uniqueProductSlug(body.name),
      description: body.description || '',
      brand: body.brand || 'Zaybor Perfume',
      category: body.category,
      price: Number(body.price || 0),
      comparePrice: Number(body.comparePrice || 0),
      stock: Number(body.stock || 0),
      unit: body.unit || 'pc',
      images: parseImages(req),
      tags: typeof body.tags === 'string' ? body.tags.split(',').map((t) => t.trim()).filter(Boolean) : (body.tags || []),
      rating: 0,
      numReviews: 0,
      sold: 0,
      isFeatured: body.isFeatured === 'true' || body.isFeatured === true,
      isActive: body.isActive === undefined ? true : body.isActive === 'true' || body.isActive === true,
      createdAt: now,
      updatedAt: now
    };
    state.products.unshift(product);
    res.status(201).json({ success: true, product: populateCategory(product) });
  });

  router.put('/products/:id', memProtect, memAdminOnly, upload.array('images', 6), processUploads, (req, res) => {
    const product = state.products.find((p) => p._id === req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'That product does not exist.' });
    const body = { ...(req.body || {}) };
    product.images = parseImages(req);
    if (typeof body.tags === 'string') body.tags = body.tags.split(',').map((t) => t.trim()).filter(Boolean);
    ['isFeatured', 'isActive'].forEach((k) => {
      if (body[k] !== undefined) body[k] = body[k] === 'true' || body[k] === true;
    });
    ['name', 'description', 'brand', 'category', 'unit', 'tags', 'isFeatured', 'isActive'].forEach((k) => {
      if (body[k] !== undefined) product[k] = body[k];
    });
    ['price', 'comparePrice', 'stock'].forEach((k) => {
      if (body[k] !== undefined) product[k] = Number(body[k]);
    });
    if (body.name) product.slug = uniqueProductSlug(body.name, product._id);
    product.updatedAt = new Date();
    res.json({ success: true, product: populateCategory(product) });
  });

  router.delete('/products/:id', memProtect, memAdminOnly, (req, res) => {
    const idx = state.products.findIndex((p) => p._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'That product does not exist.' });
    state.products.splice(idx, 1);
    res.json({ success: true, message: 'Product deleted.' });
  });

  // ---- Cart ----
  router.get('/cart', memProtect, (req, res) => {
    res.json({ success: true, cart: shapeCart(req.user._id) });
  });

  router.post('/cart', memProtect, (req, res) => {
    const { productId, qty = 1 } = req.body || {};
    const product = state.products.find((p) => p._id === productId && p.isActive);
    if (!product) return res.status(404).json({ success: false, message: 'That product is unavailable.' });
    const cart = state.carts.get(req.user._id) || [];
    const line = cart.find((i) => i.product === productId);
    const nextQty = (line ? line.qty : 0) + Number(qty);
    if (nextQty > product.stock) return res.status(400).json({ success: false, message: `Only ${product.stock} left in stock.` });
    if (line) line.qty = nextQty;
    else cart.push({ product: productId, qty: Number(qty) });
    state.carts.set(req.user._id, cart);
    res.json({ success: true, cart: shapeCart(req.user._id) });
  });

  router.put('/cart/:productId', memProtect, (req, res) => {
    const { qty } = req.body || {};
    let cart = state.carts.get(req.user._id) || [];
    const line = cart.find((i) => i.product === req.params.productId);
    if (!line) return res.status(404).json({ success: false, message: 'That item is not in your cart.' });
    if (Number(qty) < 1) {
      cart = cart.filter((i) => i.product !== req.params.productId);
    } else {
      const product = state.products.find((p) => p._id === req.params.productId);
      if (!product) return res.status(404).json({ success: false, message: 'That product is unavailable.' });
      if (Number(qty) > product.stock) return res.status(400).json({ success: false, message: `Only ${product.stock} left in stock.` });
      line.qty = Number(qty);
    }
    state.carts.set(req.user._id, cart);
    res.json({ success: true, cart: shapeCart(req.user._id) });
  });

  router.delete('/cart/:productId', memProtect, (req, res) => {
    const cart = (state.carts.get(req.user._id) || []).filter((i) => i.product !== req.params.productId);
    state.carts.set(req.user._id, cart);
    res.json({ success: true, cart: shapeCart(req.user._id) });
  });

  router.delete('/cart', memProtect, (req, res) => {
    state.carts.set(req.user._id, []);
    res.json({ success: true, cart: { items: [], itemsTotal: 0 } });
  });

  // ---- Orders ----
  router.post('/orders', memOptionalAuth, (req, res) => {
    const { shippingAddress, paymentMethod = 'cod', note, items: guestItems, deliveryZone = 'inside_dhaka' } = req.body || {};
    if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.line1 || !shippingAddress?.city) {
      return res.status(400).json({ success: false, message: 'Add a delivery name, phone, address and city.' });
    }
    let cartLines;
    if (req.user) {
      const cart = state.carts.get(req.user._id) || [];
      if (cart.length === 0) return res.status(400).json({ success: false, message: 'Your cart is empty.' });
      cartLines = cart.map((i) => ({ productId: i.product, qty: i.qty }));
    } else {
      if (!Array.isArray(guestItems) || guestItems.length === 0) {
        return res.status(400).json({ success: false, message: 'Your cart is empty.' });
      }
      cartLines = guestItems.map((i) => ({ productId: i.product, qty: i.qty }));
    }

    const items = [];
    let itemsTotal = 0;
    for (const line of cartLines) {
      const product = state.products.find((p) => p._id === line.productId && p.isActive);
      if (!product) return res.status(400).json({ success: false, message: 'One of the items is no longer available.' });
      if (product.stock < line.qty) return res.status(400).json({ success: false, message: `${product.name}: only ${product.stock} left in stock.` });
    }
    for (const line of cartLines) {
      const product = state.products.find((p) => p._id === line.productId);
      product.stock -= line.qty;
      product.sold += line.qty;
      items.push({ product: product._id, name: product.name, image: product.images?.[0] || '', price: product.price, qty: line.qty });
      itemsTotal += product.price * line.qty;
    }

    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    const shippingFee = shippingFor(itemsTotal, deliveryZone);
    const order = {
      _id: newId(),
      orderNumber: `AM-${stamp}-${rand}`,
      user: req.user?._id || null,
      items,
      shippingAddress,
      deliveryZone,
      paymentMethod,
      isPaid: false,
      note,
      itemsTotal,
      shippingFee,
      discount: 0,
      grandTotal: itemsTotal + shippingFee,
      status: 'pending',
      history: [{ status: 'pending', at: d, by: req.user?.name || shippingAddress.fullName, note: 'Order placed' }],
      createdAt: d,
      updatedAt: d
    };
    state.orders.unshift(order);
    if (req.user) state.carts.set(req.user._id, []);
    res.status(201).json({ success: true, order });
  });

  const populateOrderUser = (o) => {
    const u = o.user ? state.users.find((x) => x._id === o.user) : null;
    return { ...o, user: u ? { _id: u._id, name: u.name, email: u.email, phone: u.phone } : null };
  };

  router.get('/orders/stats/overview', memProtect, memAdminOnly, (req, res) => {
    const activeOrders = state.orders.filter((o) => o.status !== 'cancelled');
    const revenue = activeOrders.reduce((s, o) => s + o.grandTotal, 0);
    const byStatus = {};
    state.orders.forEach((o) => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });

    const seriesMap = new Map();
    activeOrders.forEach((o) => {
      const day = new Date(o.createdAt).toISOString().slice(0, 10);
      const cur = seriesMap.get(day) || { _id: day, total: 0, count: 0 };
      cur.total += o.grandTotal;
      cur.count += 1;
      seriesMap.set(day, cur);
    });

    res.json({
      success: true,
      stats: {
        revenue,
        orders: activeOrders.length,
        customers: state.users.filter((u) => u.role === 'user').length,
        products: state.products.length,
        byStatus,
        revenueSeries: Array.from(seriesMap.values()).sort((a, b) => a._id.localeCompare(b._id)),
        recent: state.orders.slice(0, 6).map(populateOrderUser),
        lowStock: state.products.filter((p) => p.isActive && p.stock <= 5).sort((a, b) => a.stock - b.stock).slice(0, 6)
      }
    });
  });

  router.get('/orders/mine', memProtect, (req, res) => {
    const orders = state.orders.filter((o) => o.user === req.user._id);
    res.json({ success: true, orders });
  });

  router.get('/orders', memProtect, memAdminOnly, (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, parseInt(req.query.limit, 10) || 15);
    let list = state.orders.slice();
    if (req.query.status && req.query.status !== 'all') list = list.filter((o) => o.status === req.query.status);
    if (req.query.q) {
      const needle = String(req.query.q).toLowerCase();
      list = list.filter((o) => o.orderNumber.toLowerCase().includes(needle));
    }
    const total = list.length;
    const orders = list.slice((page - 1) * limit, page * limit).map(populateOrderUser);
    res.json({ success: true, orders, page, pages: Math.ceil(total / limit), total });
  });

  router.get('/orders/:id', memProtect, (req, res) => {
    const order = state.orders.find((o) => o._id === req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'That order does not exist.' });
    if (order.user !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You cannot view this order.' });
    }
    res.json({ success: true, order: populateOrderUser(order) });
  });

  router.put('/orders/:id/cancel', memProtect, (req, res) => {
    const order = state.orders.find((o) => o._id === req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'That order does not exist.' });
    if (order.user !== req.user._id) return res.status(403).json({ success: false, message: 'You cannot change this order.' });
    if (!['pending', 'accepted'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'This order has already shipped and can no longer be cancelled.' });
    }
    order.items.forEach((item) => {
      const p = state.products.find((prod) => prod._id === item.product);
      if (p) { p.stock += item.qty; p.sold = Math.max(0, p.sold - item.qty); }
    });
    order.status = 'cancelled';
    order.cancelReason = req.body?.reason || 'Cancelled by customer';
    order.history.push({ status: 'cancelled', at: new Date(), by: req.user.name, note: order.cancelReason });
    res.json({ success: true, order });
  });

  router.put('/orders/:id/status', memProtect, memAdminOnly, (req, res) => {
    const { status, note } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ success: false, message: 'That status is not valid.' });
    const order = state.orders.find((o) => o._id === req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'That order does not exist.' });
    if (order.status === status) return res.json({ success: true, order });
    if (order.status === 'cancelled' && status !== 'cancelled') {
      return res.status(400).json({ success: false, message: 'A cancelled order cannot be reopened. Ask the customer to order again.' });
    }
    if (status === 'cancelled' && order.status !== 'cancelled') {
      order.items.forEach((item) => {
        const p = state.products.find((prod) => prod._id === item.product);
        if (p) { p.stock += item.qty; p.sold = Math.max(0, p.sold - item.qty); }
      });
      order.cancelReason = note || 'Cancelled by store';
    }
    if (status === 'delivered') {
      order.isPaid = true;
      order.paidAt = order.paidAt || new Date();
    }
    order.status = status;
    order.history.push({ status, at: new Date(), by: req.user.name, note });
    res.json({ success: true, order });
  });

  router.put('/orders/:id/payment', memProtect, memAdminOnly, (req, res) => {
    const order = state.orders.find((o) => o._id === req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'That order does not exist.' });
    order.isPaid = !order.isPaid;
    order.paidAt = order.isPaid ? new Date() : undefined;
    order.paymentRef = req.body?.paymentRef || order.paymentRef;
    order.history.push({ status: order.status, at: new Date(), by: req.user.name, note: order.isPaid ? 'Marked paid' : 'Marked unpaid' });
    res.json({ success: true, order });
  });

  // ---- Users (admin) ----
  router.get('/users', memProtect, memAdminOnly, (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, parseInt(req.query.limit, 10) || 20);
    let list = state.users.slice();
    if (req.query.q) {
      const needle = String(req.query.q).toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(needle) || u.email.toLowerCase().includes(needle));
    }
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const total = list.length;
    const users = list.slice((page - 1) * limit, page * limit).map((u) => {
      const userOrders = state.orders.filter((o) => o.user === u._id && o.status !== 'cancelled');
      return {
        ...publicUser(u),
        isBlocked: u.isBlocked,
        orders: userOrders.length,
        spent: userOrders.reduce((s, o) => s + o.grandTotal, 0)
      };
    });
    res.json({ success: true, page, pages: Math.ceil(total / limit), total, users });
  });

  router.get('/users/:id', memProtect, memAdminOnly, (req, res) => {
    const user = state.users.find((u) => u._id === req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'That customer does not exist.' });
    const orders = state.orders.filter((o) => o.user === user._id);
    res.json({ success: true, user: { ...publicUser(user), isBlocked: user.isBlocked }, orders });
  });

  router.put('/users/:id/block', memProtect, memAdminOnly, (req, res) => {
    const user = state.users.find((u) => u._id === req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'That customer does not exist.' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'You cannot suspend an admin account.' });
    user.isBlocked = !user.isBlocked;
    res.json({ success: true, isBlocked: user.isBlocked });
  });

  return router;
};
