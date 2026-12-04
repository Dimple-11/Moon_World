import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB, getDBStatus } from './db.js';
import authRoutes from './routes/auth.routes.js';
import messagesRoutes from './routes/messages.routes.js';
import blogsRoutes from './routes/blogs.routes.js';
import galleryRoutes from './routes/gallery.routes.js';
import aiRoutes from './routes/ai.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import settingsRoutes from './routes/settings.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration: allow explicit origins in split deployments or reflect origin when unset
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(cors({
  origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
  credentials: true,
}));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Trust first proxy (Render, Railway, Vercel, Nginx) for rate-limiting & secure cookies
app.set('trust proxy', 1);

// Health Check Endpoint
app.get('/api/health', async (req, res) => {
  await connectDB();
  res.json({
    status: 'ok',
    app: 'Dimplverse Studio Backend',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    database: getDBStatus(),
    geminiConfigured: !!(process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('YOUR_')),
    imagekitConfigured: !!(
      process.env.IMAGEKIT_PUBLIC_KEY &&
      process.env.IMAGEKIT_PRIVATE_KEY &&
      process.env.IMAGEKIT_URL_ENDPOINT &&
      !process.env.IMAGEKIT_PUBLIC_KEY.includes('YOUR_') &&
      !process.env.IMAGEKIT_PRIVATE_KEY.includes('YOUR_') &&
      !process.env.IMAGEKIT_URL_ENDPOINT.includes('YOUR_')
    ),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/blogs', blogsRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/settings', settingsRoutes);

// In production, serve built frontend assets if dist exists
const distPath = path.join(__dirname, '../dist');
const distIndexPath = path.join(distPath, 'index.html');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

// Fallback SPA handler in Express 5
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, error: 'API endpoint not found' });
  }
  if (fs.existsSync(distIndexPath)) {
    return res.sendFile(distIndexPath);
  }
  return res.status(404).json({
    success: false,
    error: 'Frontend bundle not built yet. Run "pnpm run build" first.',
  });
});

// Start standalone HTTP server (skipped under Vercel serverless runtime)
if (!process.env.VERCEL) {
  app.listen(PORT, async () => {
    console.log(`🌸 [Dimplverse Server] Listening on http://localhost:${PORT}`);
    await connectDB();
  });
}

export default app;
