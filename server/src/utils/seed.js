import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Banner from '../models/Banner.js';

dotenv.config();

const categories = [
  { name: 'Oud & Woods', icon: 'Flame', order: 1, image: '/images/perfume_oud_velvet_1796572569512.jpg', description: 'Resinous aged agarwood, smoked cedar, and saffron extraits.' },
  { name: 'Floral & Rose', icon: 'Sparkles', order: 2, image: '/images/perfume_rose_crimson_1796572568988.jpg', description: 'Velvety damask rose, dark peony, and spiced pink pepper.' },
  { name: 'Amber & Musk', icon: 'Droplets', order: 3, image: '/images/perfume_amber_elixir_1796572570674.jpg', description: 'Warm benzoin, toasted tonka bean, and luminous skin musks.' },
  { name: 'Extrait & Attar', icon: 'Crown', order: 4, image: '/images/perfume_hero_noir_1796572568246.jpg', description: 'High-concentration pure perfume oils and nocturnal extraits.' },
  { name: 'Discovery Sets', icon: 'Package', order: 5, image: '/images/perfume_discovery_set_1796572570125.jpg', description: 'Curated velvet coffrets to wear and test on skin.' }
];

const productsFor = (map) => [
  { name: 'Velvet Oud', category: map['Oud & Woods'], price: 4850, comparePrice: 5400, stock: 28, unit: '50 ml', brand: 'Zaybor Atelier', images: ['/images/perfume_oud_velvet_1796572569512.jpg'], tags: ['oud', 'saffron', 'woody', 'extrait', 'burgundy'], isFeatured: true, description: 'Top: Black Saffron & Cardamom. Heart: Aged Assam Oud. Base: Smoked Labdanum & Guaiac Wood. 32% oil concentration.' },
  { name: 'Frost Iris', category: map['Floral & Rose'], price: 3850, comparePrice: 4300, stock: 32, unit: '50 ml', brand: 'Maison Zaybor', images: ['/images/perfume_hero_noir_1796572568246.jpg'], tags: ['iris', 'musk', 'floral', 'glacier'], isFeatured: true, description: 'Top: Frosted Bergamot & Aldehydes. Heart: Florentine Orris Butter. Base: White Cedar & Cashmere Musk. 28% oil concentration.' },
  { name: 'Azure Vetiver', category: map['Oud & Woods'], price: 3600, comparePrice: 4050, stock: 30, unit: '50 ml', brand: 'Zaybor Atelier', images: ['/images/perfume_amber_elixir_1796572570674.jpg'], tags: ['vetiver', 'marine', 'woody', 'aqua'], isFeatured: true, description: 'Top: Sea Salt & Petitgrain. Heart: Haitian Vetiver Root. Base: Driftwood & Mineral Ambergris. 28% oil concentration.' },
  { name: 'Moss Cedar', category: map['Oud & Woods'], price: 3950, stock: 26, unit: '50 ml', brand: 'Zaybor Atelier', images: ['/images/perfume_oud_velvet_1796572569512.jpg'], tags: ['moss', 'cedar', 'sandalwood', 'olive'], description: 'Top: Crushed Cypress & Cardamom. Heart: Oakmoss & Atlas Cedar. Base: Mysore Sandalwood & Patchouli. 30% oil concentration.' },
  { name: 'Citron Noir', category: map['Extrait & Attar'], price: 4400, comparePrice: 4950, stock: 22, unit: '50 ml', brand: 'Zaybor Atelier', images: ['/images/perfume_hero_noir_1796572568246.jpg'], tags: ['yuzu', 'incense', 'smoke', 'volt'], isFeatured: true, description: 'Top: Electric Yuzu & Black Pepper. Heart: Charred Elemi Resin. Base: Smoked Birch & Dark Vetiver. 32% oil concentration.' },
  { name: 'Dune Amber', category: map['Amber & Musk'], price: 4100, stock: 25, unit: '50 ml', brand: 'Maison Zaybor', images: ['/images/perfume_amber_elixir_1796572570674.jpg'], tags: ['amber', 'sand', 'warm', 'sandstone'], description: 'Top: Spiced Nutmeg & Saffron. Heart: Warm Desert Myrrh. Base: Benzoin Resin & Toasted Tonka. 30% oil concentration.' },
  { name: 'Saffron Bloom', category: map['Amber & Musk'], price: 3950, comparePrice: 4450, stock: 29, unit: '50 ml', brand: 'Maison Zaybor', images: ['/images/perfume_rose_crimson_1796572568988.jpg'], tags: ['saffron', 'coral', 'honey', 'amber'], description: 'Top: Red Saffron & Blood Orange. Heart: Jasmine Sambac. Base: Wildflower Honey & Warm Amber. 28% oil concentration.' },
  { name: 'Damask Rose', category: map['Floral & Rose'], price: 3900, comparePrice: 4400, stock: 35, unit: '50 ml', brand: 'Maison Zaybor', images: ['/images/perfume_rose_crimson_1796572568988.jpg'], tags: ['rose', 'floral', 'patchouli'], isFeatured: true, description: 'Top: Crushed Pink Pepper & Bergamot. Heart: Turkish Damask Rose. Base: Velvet Patchouli & Cashmere Musk. 30% oil concentration.' },
  { name: 'Ambre Elixir', category: map['Amber & Musk'], price: 4250, comparePrice: 4750, stock: 24, unit: '50 ml', brand: 'Maison Zaybor', images: ['/images/perfume_amber_elixir_1796572570674.jpg'], tags: ['amber', 'tonka', 'warm', 'ember'], isFeatured: true, description: 'Top: Spiced Mandarin & Clove. Heart: Golden Labdanum Resin. Base: Roasted Tonka Bean & White Suede. 32% oil concentration.' },
  { name: 'Iris Minuit', category: map['Floral & Rose'], price: 3450, comparePrice: 3850, stock: 38, unit: '50 ml', brand: 'Maison Zaybor', images: ['/images/perfume_discovery_set_1796572570125.jpg'], tags: ['lavender', 'iris', 'vanilla', 'peony'], description: 'Top: Wild Lavender & Morello Cherry. Heart: Velvet Peony & Iris. Base: Bourbon Vanilla & Soft Musk. 28% oil concentration.' },
  { name: 'Nocturne Attar', category: map['Extrait & Attar'], price: 5600, comparePrice: 6200, stock: 19, unit: '100 ml', brand: 'Sylhet Reserve', images: ['/images/perfume_hero_noir_1796572568246.jpg'], tags: ['plum', 'incense', 'attar', 'nocturnal'], isFeatured: true, description: 'Top: Roasted Black Plum & Clove. Heart: Frankincense Tears. Base: Black Vanilla, Musk & Agarwood. 35% pure extrait oil.' },
  { name: 'Atelier Coffret', category: map['Discovery Sets'], price: 1650, comparePrice: 1950, stock: 45, unit: '5 × 2 ml set', brand: 'Zaybor Atelier', images: ['/images/perfume_discovery_set_1796572570125.jpg'], tags: ['discovery', 'sample', 'gift', 'vials'], isFeatured: true, description: 'Five signature 2 ml glass atomizers housed in our burgundy velvet box. Includes a ৳500 credit toward your next full flacon.' }
];

const run = async () => {
  await connectDB();
  const wipe = process.argv.includes('--fresh');

  if (wipe) {
    await Promise.all([Category.deleteMany(), Product.deleteMany(), Banner.deleteMany()]);
    console.log('Cleared categories, products and banners.');
  }

  const catDocs = {};
  for (const c of categories) {
    const doc = await Category.findOneAndUpdate({ name: c.name }, c, { upsert: true, new: true, setDefaultsOnInsert: true });
    catDocs[c.name] = doc._id;
  }
  console.log(`Categories ready: ${Object.keys(catDocs).join(', ')}`);

  for (const p of productsFor(catDocs)) {
    const exists = await Product.findOne({ name: p.name });
    if (!exists) await Product.create(p);
  }
  console.log(`Products ready: ${await Product.countDocuments()}`);

  if ((await Banner.countDocuments()) === 0) {
    await Banner.create([
      { title: 'Signature scents, bottled in shadow', subtitle: 'Small-batch extraits, aged Assam oud, and velvety damask rose — crafted to linger from dusk till dawn.', image: '/images/perfume_hero_noir_1796572568246.jpg', ctaLabel: 'Explore fragrances', ctaLink: '/shop', placement: 'hero', order: 1 },
      { title: 'Sample five extraits before choosing', subtitle: 'Order the Atelier Velvet Discovery Coffret with complimentary Dhaka delivery over ৳2,000.', image: '/images/perfume_discovery_set_1796572570125.jpg', ctaLabel: 'Shop discovery sets', ctaLink: '/shop?category=discovery-sets', placement: 'hero', order: 2 }
    ]);
    console.log('Starter banners created.');
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@arcanemart.com').toLowerCase();
  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'Store Admin',
      email,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'admin'
    });
    console.log(`Admin created: ${email}`);
  } else {
    admin.role = 'admin';
    await admin.save({ validateBeforeSave: false });
    console.log(`Admin already exists: ${email}`);
  }

  await mongoose.connection.close();
  console.log('Seed complete.');
  process.exit(0);
};

run().catch((e) => {
  console.error('Seed failed:', e.message);
  process.exit(1);
});
