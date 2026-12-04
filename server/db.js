import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { Admin } from './models/Admin.js';
import { Blog } from './models/Blog.js';
import { Gallery } from './models/Gallery.js';
import { SiteSettings } from './models/SiteSettings.js';
import { initialBlogs, initialGallery, inMemoryStore } from './seedData.js';

dotenv.config();

let isConnected = false;
let connectPromise = null;
let seededThisRun = false;
let warnedMissingUri = false;

async function ensureSeededData() {
  if (seededThisRun) return;
  seededThisRun = true;

  try {
    // 1. Auto-seed owner admin from environment if Admin collection is empty
    const adminCount = await Admin.countDocuments();
    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (adminCount === 0 && envEmail && envPass) {
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(envPass, salt);
      await Admin.create({
        email: envEmail,
        passwordHash,
        name: 'Dimple',
        role: 'owner',
      });
      console.log('🔐 [MongoDB] Seeded initial owner admin account from environment.');
    }

    // 2. Seed initial blogs if empty so /blog isn't blank on first deploy
    const blogCount = await Blog.countDocuments();
    if (blogCount === 0 && initialBlogs.length > 0) {
      await Blog.insertMany(initialBlogs.map(({ _id, ...rest }) => rest));
      console.log(`📝 [MongoDB] Seeded ${initialBlogs.length} initial blog posts.`);
    }

    // 3. Seed initial gallery if empty
    const galleryCount = await Gallery.countDocuments();
    if (galleryCount === 0 && initialGallery.length > 0) {
      await Gallery.insertMany(initialGallery.map(({ _id, ...rest }) => rest));
      console.log(`🖼️ [MongoDB] Seeded ${initialGallery.length} initial gallery items.`);
    }

    // 4. Seed default global settings if empty
    const settingsCount = await SiteSettings.countDocuments({ key: 'global_settings' });
    if (settingsCount === 0) {
      await SiteSettings.create({
        key: 'global_settings',
        ...inMemoryStore.siteSettings,
      });
      console.log('⚙️ [MongoDB] Seeded default site settings.');
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Initial seed skipped or failed:', err.message);
  }
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('YOUR_MONGODB_URI') || uri.includes('YOUR_USERNAME')) {
    if (!warnedMissingUri) {
      warnedMissingUri = true;
      console.warn('⚠️ [MongoDB] MONGODB_URI is not set or using placeholder. Running with in-memory fallback.');
    }
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    await ensureSeededData();
    return true;
  }

  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      isConnected = true;
      console.log("✨ [MongoDB] Connected successfully to Dimple's World database.");
      await ensureSeededData();
      return true;
    } catch (error) {
      console.error('❌ [MongoDB] Connection error:', error.message);
      console.warn('⚠️ [MongoDB] Falling back to memory storage mode so server stays healthy.');
      isConnected = false;
      connectPromise = null;
      return false;
    }
  })();

  return connectPromise;
}

export function getDBStatus() {
  const ready = mongoose.connection.readyState === 1;
  return {
    connected: isConnected || ready,
    state: mongoose.connection.readyState,
    statusText: (isConnected || ready) ? 'Connected' : 'In-Memory Mock Fallback',
  };
}
