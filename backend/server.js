require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');

const tmdbService = require('./services/tmdbService');
const malService = require('./services/malService');
const themesService = require('./services/themesService');

const app = express();
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 5000;

// Security, compression & CORS
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://animenationindia.online',
  'https://www.animenationindia.online',
  'https://animenationindia.animenationindia-global.workers.dev',
  'https://animenationindia.vercel.app',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('CORS blocked'));
    },
    credentials: true,
  })
);

app.use(
  '/api/',
  rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Nodemailer SMTP transport (used for Email Backup Relay)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, ''),
  },
});

// 1. Health & Ping
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AnimeNation India Utility Backend',
    features: ['tmdb-proxy', 'mal-5key-fallback', 'animethemes', 'email-relay'],
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/ping', (_req, res) => {
  res.json({ status: 'pong', uptime: Math.floor(process.uptime()), timestamp: Date.now() });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    tmdbConfigured: Boolean(process.env.TMDB_API_KEY),
    malKeysConfigured: [1, 2, 3, 4, 5].filter((i) => Boolean(process.env[`MAL_CLIENT_ID_${i}`])).length,
    smtpConfigured: Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS),
    uptime: Math.floor(process.uptime()),
  });
});

// 2. TMDB Unblocked Proxy
app.get('/api/tmdb/hero', async (req, res) => {
  try {
    const data = await tmdbService.getHeroBackdrop(req.query.title);
    res.json({ success: Boolean(data), data });
  } catch (err) {
    res.json({ success: false, data: null, error: err.message });
  }
});

app.get('/api/tmdb/anime', async (req, res) => {
  try {
    const data = await tmdbService.getAnimeEnrichment(req.query.title, req.query.year);
    res.json({ success: Boolean(data), data });
  } catch (err) {
    res.json({ success: false, data: null, error: err.message });
  }
});

app.get('/api/tmdb/episodes', async (req, res) => {
  try {
    const data = await tmdbService.getSeasonEpisodes(req.query.tmdbId, req.query.season || 1);
    res.json({ success: true, data });
  } catch (err) {
    res.json({ success: false, data: [], error: err.message });
  }
});

// 3. AnimeThemes OP/ED
app.get('/api/anime/:id/themes', async (req, res) => {
  try {
    const data = await themesService.getAnimeThemes(req.query.title, req.params.id);
    res.json({ success: true, data });
  } catch {
    res.json({ success: true, data: [] });
  }
});

// 4. 5-Key Official MAL v2 Pool Fallback
app.get('/api/mal/proxy', async (req, res) => {
  try {
    const endpoint = String(req.query.endpoint || '').trim();
    if (!endpoint.startsWith('/')) {
      return res.status(400).json({ success: false, error: 'Invalid MAL endpoint' });
    }
    const data = await malService.fetchMAL(endpoint);
    res.json({ success: Boolean(data), data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/anime/ranking/:type', async (req, res) => {
  try {
    const data = await malService.getRankings(
      req.params.type,
      Number(req.query.limit) || 24,
      Number(req.query.offset) || 0
    );
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/anime/search/query', async (req, res) => {
  try {
    const data = await malService.searchAnime(String(req.query.q || ''), Number(req.query.limit) || 20);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/search/suggestions', async (req, res) => {
  try {
    const data = await malService.getSearchSuggestions(String(req.query.q || ''), Number(req.query.limit) || 5);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/anime/:id/recommendations', async (req, res) => {
  try {
    const data = await malService.getRecommendations(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/anime/:id', async (req, res) => {
  try {
    const data = await malService.getAnimeDetails(req.params.id);
    if (!data) return res.status(404).json({ success: false, error: 'Anime not found' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/manga/top', async (req, res) => {
  try {
    const data = await malService.getTopManga(
      String(req.query.type || 'all'),
      Number(req.query.limit) || 24,
      Number(req.query.offset) || 0
    );
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/manga/search', async (req, res) => {
  try {
    const data = await malService.searchManga(String(req.query.q || ''), Number(req.query.limit) || 20);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/manga/:id', async (req, res) => {
  try {
    const data = await malService.getMangaDetails(req.params.id);
    if (!data) return res.status(404).json({ success: false, error: 'Manga not found' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Email SMTP Backup Relay
app.post('/api/email/send', express.json({ limit: '512kb' }), async (req, res) => {
  try {
    const secret = process.env.EMAIL_RELAY_SECRET || process.env.GMAIL_WEBHOOK_SECRET || process.env.ADMIN_PASSCODE;
    const provided = req.headers['x-internal-key'] || '';
    if (!secret || provided !== secret) {
      return res.status(401).json({ success: false, error: 'Unauthorized relay request' });
    }
    const { to, subject, html, text, fromName, replyTo } = req.body || {};
    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({ success: false, error: 'Missing required email fields' });
    }
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(503).json({ success: false, error: 'SMTP credentials not configured on backend' });
    }
    await transporter.sendMail({
      from: `"${fromName || 'Anime Nation India'}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text,
      replyTo: replyTo || process.env.EMAIL_USER,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[AnimeNation Backend] Running cleanly on port ${PORT}`);
});
