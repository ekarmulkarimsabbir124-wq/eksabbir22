import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, {type NextFunction, type Request, type Response} from 'express';
import {
  DEFAULT_SITE_CONTENT,
  type ContactMessage,
  type PortfolioCategory,
  type SiteContent,
} from './src/data/defaultSiteContent.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'site-store.json');
const AUTH_PATH = path.resolve(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(UPLOAD_DIR, {recursive: true});

interface SiteStore {
  content: SiteContent;
  messages: ContactMessage[];
}

interface StoredAdminAuth {
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
}

interface SessionRecord {
  username: string;
  expiresAt: number;
}

const VALID_CATEGORIES = new Set<Exclude<PortfolioCategory, 'All Projects'>>([
  'AI Projects',
  'Graphic Design',
  'Web Development',
  'App Development',
  'Digital Marketing',
  'Video Editing',
]);

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const sessions = new Map<string, SessionRecord>();
const authAttempts = new Map<string, {count: number; resetAt: number}>();
const contactAttempts = new Map<string, {count: number; resetAt: number}>();

// Periodically prune expired sessions and rate-limit records to prevent memory growth.
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expiresAt < now) sessions.delete(token);
  }
  for (const [key, entry] of authAttempts.entries()) {
    if (entry.resetAt < now) authAttempts.delete(key);
  }
  for (const [key, entry] of contactAttempts.entries()) {
    if (entry.resetAt < now) contactAttempts.delete(key);
  }
}, 5 * 60 * 1000);
cleanupTimer.unref();

function cloneDefaultContent(): SiteContent {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)) as SiteContent;
}

function readStore(): SiteStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<SiteStore>;
      if (parsed && parsed.content && typeof parsed.content === 'object') {
        return {
          content: mergeWithDefaults(parsed.content),
          messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        };
      }
    }
  } catch {
    // Fall back to default store if file cannot be read.
  }

  const initial: SiteStore = {
    content: cloneDefaultContent(),
    messages: [],
  };
  writeStore(initial);
  return initial;
}

function writeStore(store: SiteStore): void {
  const tempPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function readAdminAuth(): StoredAdminAuth | null {
  try {
    if (!fs.existsSync(AUTH_PATH)) return null;
    const parsed = JSON.parse(fs.readFileSync(AUTH_PATH, 'utf8')) as Partial<StoredAdminAuth>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string'
    ) {
      return {
        username: parsed.username,
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function getEnvAdminCredentials(): {username: string; password: string} | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  const envUser = process.env.ADMIN_USERNAME?.trim();
  if (envPass && envUser) {
    return {username: envUser, password: envPass};
  }
  return null;
}

function hashPassword(password: string, saltHex?: string): {salt: string; hash: string} {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return {salt, hash: derived};
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    const dummy = Buffer.alloc(bufA.length);
    crypto.timingSafeEqual(bufA, dummy);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function sanitizeText(val: unknown, fallback: string, maxLen = 2000): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function sanitizeUrl(val: unknown, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return '';
  // Block ASCII control characters and backslashes that browsers may normalize unexpectedly.
  if (/[\x00-\x1f\x7f\\]/.test(trimmed)) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 500);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return fallback;
  }
  return '';
}

function sanitizeStringArray(val: unknown, fallback: string[], maxItems = 20): string[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim().slice(0, 3000))
    .filter((entry) => entry.length > 0)
    .slice(0, maxItems);
}

function mergeWithDefaults(input: Partial<SiteContent>): SiteContent {
  const base = cloneDefaultContent();

  return {
    brand: {
      name: sanitizeText(input.brand?.name, base.brand.name, 60) || base.brand.name,
      logoUrl: sanitizeUrl(input.brand?.logoUrl, ''),
      ownerName: sanitizeText(input.brand?.ownerName, base.brand.ownerName, 120) || base.brand.ownerName,
      siteTitle: sanitizeText(input.brand?.siteTitle, base.brand.siteTitle, 140) || base.brand.siteTitle,
      footerTagline: sanitizeText(input.brand?.footerTagline, base.brand.footerTagline, 200),
      copyrightText: sanitizeText(input.brand?.copyrightText, base.brand.copyrightText, 200),
      footerNote: sanitizeText(input.brand?.footerNote, base.brand.footerNote, 200),
    },
    hero: {
      eyebrow: sanitizeText(input.hero?.eyebrow, base.hero.eyebrow, 60),
      heading: sanitizeText(input.hero?.heading, base.hero.heading, 120),
      subtitle: sanitizeText(input.hero?.subtitle, base.hero.subtitle, 240),
      description: sanitizeText(input.hero?.description, base.hero.description, 600),
      primaryCta: sanitizeText(input.hero?.primaryCta, base.hero.primaryCta, 60),
      secondaryCta: sanitizeText(input.hero?.secondaryCta, base.hero.secondaryCta, 60),
      imageUrl: sanitizeUrl(input.hero?.imageUrl, base.hero.imageUrl) || base.hero.imageUrl,
      imageAlt: sanitizeText(input.hero?.imageAlt, base.hero.imageAlt, 240),
    },
    about: {
      eyebrow: sanitizeText(input.about?.eyebrow, base.about.eyebrow, 60),
      title: sanitizeText(input.about?.title, base.about.title, 120),
      paragraphs: sanitizeStringArray(input.about?.paragraphs, base.about.paragraphs, 12),
    },
    skillsSection: {
      eyebrow: sanitizeText(input.skillsSection?.eyebrow, base.skillsSection.eyebrow, 60),
      title: sanitizeText(input.skillsSection?.title, base.skillsSection.title, 120),
      items: Array.isArray(input.skillsSection?.items)
        ? input.skillsSection.items.slice(0, 30).map((item, idx) => ({
            id: sanitizeText(item?.id, `skill-${idx + 1}`, 60) || `skill-${idx + 1}`,
            name: sanitizeText(item?.name, 'New Skill', 100),
            note: sanitizeText(item?.note, '', 160),
          }))
        : base.skillsSection.items,
    },
    servicesSection: {
      eyebrow: sanitizeText(input.servicesSection?.eyebrow, base.servicesSection.eyebrow, 60),
      title: sanitizeText(input.servicesSection?.title, base.servicesSection.title, 120),
      items: Array.isArray(input.servicesSection?.items)
        ? input.servicesSection.items.slice(0, 20).map((item, idx) => ({
            id: sanitizeText(item?.id, `srv-${idx + 1}`, 60) || `srv-${idx + 1}`,
            number:
              sanitizeText(item?.number, String(idx + 1).padStart(2, '0'), 10) ||
              String(idx + 1).padStart(2, '0'),
            title: sanitizeText(item?.title, 'New Service', 120),
            description: sanitizeText(item?.description, '', 400),
          }))
        : base.servicesSection.items,
    },
    portfolioSection: {
      eyebrow: sanitizeText(input.portfolioSection?.eyebrow, base.portfolioSection.eyebrow, 60),
      title: sanitizeText(input.portfolioSection?.title, base.portfolioSection.title, 120),
      description: sanitizeText(
        input.portfolioSection?.description,
        base.portfolioSection.description,
        400
      ),
      items: Array.isArray(input.portfolioSection?.items)
        ? input.portfolioSection.items.slice(0, 40).map((item, idx) => {
            const cat =
              typeof item?.category === 'string' &&
              VALID_CATEGORIES.has(item.category as Exclude<PortfolioCategory, 'All Projects'>)
                ? (item.category as Exclude<PortfolioCategory, 'All Projects'>)
                : 'AI Projects';
            return {
              id: sanitizeText(item?.id, `proj-${idx + 1}`, 80) || `proj-${idx + 1}`,
              title: sanitizeText(item?.title, 'Untitled Project', 120),
              category: cat,
              year: sanitizeText(item?.year, '2026', 16),
              client: sanitizeText(item?.client, '', 120),
              role: sanitizeText(item?.role, '', 120),
              description: sanitizeText(item?.description, '', 400),
              details: sanitizeText(item?.details, '', 2000),
              deliverables: sanitizeStringArray(item?.deliverables, [], 10),
              imageUrl: sanitizeUrl(item?.imageUrl, ''),
              imageAlt: sanitizeText(item?.imageAlt, item?.title || 'Project preview', 240),
            };
          })
        : base.portfolioSection.items,
    },
    notesSection: {
      eyebrow: sanitizeText(input.notesSection?.eyebrow, base.notesSection.eyebrow, 60),
      title: sanitizeText(input.notesSection?.title, base.notesSection.title, 120),
      subtitle: sanitizeText(input.notesSection?.subtitle, base.notesSection.subtitle, 400),
      items: Array.isArray(input.notesSection?.items)
        ? input.notesSection.items.slice(0, 40).map((item, idx) => ({
            id: sanitizeText(item?.id, `post-${idx + 1}`, 80) || `post-${idx + 1}`,
            category: sanitizeText(item?.category, 'Notes', 60),
            date: sanitizeText(item?.date, '2026', 60),
            readingTime: sanitizeText(item?.readingTime, '3 min read', 40),
            title: sanitizeText(item?.title, 'Untitled Post', 160),
            description: sanitizeText(item?.description, '', 400),
            paragraphs: sanitizeStringArray(item?.paragraphs, [], 30),
          }))
        : base.notesSection.items,
    },
    testimonialsSection: {
      eyebrow: sanitizeText(
        input.testimonialsSection?.eyebrow,
        base.testimonialsSection.eyebrow,
        60
      ),
      title: sanitizeText(input.testimonialsSection?.title, base.testimonialsSection.title, 120),
      subtitle: sanitizeText(
        input.testimonialsSection?.subtitle,
        base.testimonialsSection.subtitle,
        400
      ),
      items: Array.isArray(input.testimonialsSection?.items)
        ? input.testimonialsSection.items.slice(0, 30).map((item, idx) => ({
            id: sanitizeText(item?.id, `test-${idx + 1}`, 80) || `test-${idx + 1}`,
            name: sanitizeText(item?.name, 'Client', 100),
            role: sanitizeText(item?.role, '', 100),
            company: sanitizeText(item?.company, '', 100),
            quote: sanitizeText(item?.quote, '', 1000),
            rating:
              typeof item?.rating === 'number' && Number.isFinite(item.rating)
                ? Math.min(5, Math.max(1, Math.round(item.rating)))
                : 5,
            avatarUrl: sanitizeUrl(item?.avatarUrl, ''),
          }))
        : base.testimonialsSection.items,
    },
    visionSection: {
      eyebrow: sanitizeText(input.visionSection?.eyebrow, base.visionSection.eyebrow, 60),
      statement: sanitizeText(input.visionSection?.statement, base.visionSection.statement, 600),
      description: sanitizeText(
        input.visionSection?.description,
        base.visionSection.description,
        600
      ),
    },
    contactSection: {
      eyebrow: sanitizeText(input.contactSection?.eyebrow, base.contactSection.eyebrow, 60),
      title: sanitizeText(input.contactSection?.title, base.contactSection.title, 120),
      description: sanitizeText(
        input.contactSection?.description,
        base.contactSection.description,
        400
      ),
      email: sanitizeText(input.contactSection?.email, base.contactSection.email, 160),
      location: sanitizeText(input.contactSection?.location, base.contactSection.location, 160),
      socials: Array.isArray(input.contactSection?.socials)
        ? input.contactSection.socials.slice(0, 15).map((item, idx) => ({
            id: sanitizeText(item?.id, `soc-${idx + 1}`, 60) || `soc-${idx + 1}`,
            label: sanitizeText(item?.label, 'Link', 60),
            url: sanitizeUrl(item?.url, ''),
          }))
        : base.contactSection.socials,
    },
  };
}

function createSession(username: string): string {
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(token, {username, expiresAt: Date.now() + SESSION_TTL_MS});
  return token;
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({error: 'Authentication required.'});
    return;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) sessions.delete(token);
    res.status(401).json({error: 'Session expired. Please sign in again.'});
    return;
  }
  next();
}

function checkRateLimit(
  req: Request,
  res: Response,
  bucket: Map<string, {count: number; resetAt: number}> = authAttempts,
  maxRequests = 15,
  message = 'Too many attempts. Please try again in a few minutes.'
): boolean {
  const ip = req.ip || 'local';
  const now = Date.now();
  const entry = bucket.get(ip);
  if (!entry || entry.resetAt < now) {
    bucket.set(ip, {count: 1, resetAt: now + RATE_WINDOW_MS});
    return true;
  }
  if (entry.count >= maxRequests) {
    res.status(429).json({error: message});
    return false;
  }
  entry.count += 1;
  return true;
}

function detectImageExtension(buffer: Buffer): {ext: string; mime: string} | null {
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return {ext: 'png', mime: 'image/png'};
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return {ext: 'jpg', mime: 'image/jpeg'};
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return {ext: 'webp', mime: 'image/webp'};
  }
  if (
    buffer.length >= 6 &&
    (buffer.toString('ascii', 0, 6) === 'GIF87a' || buffer.toString('ascii', 0, 6) === 'GIF89a')
  ) {
    return {ext: 'gif', mime: 'image/gif'};
  }
  return null;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline defensive headers (omitting X-Frame-Options to preserve preview iframe embedding).
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({limit: '6mb'}));

  // Return clean JSON errors on malformed JSON or oversized bodies instead of stack traces.
  app.use((err: {status?: number; type?: string}, _req: Request, res: Response, next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({error: 'Invalid JSON request body.'});
      return;
    }
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({error: 'Request payload is too large.'});
      return;
    }
    next(err);
  });

  // Public site content endpoint
  app.get('/api/site-content', (_req, res) => {
    const store = readStore();
    res.json({content: store.content});
  });

  // Public uploaded image serving with strict confinement, nosniff & sandboxed CSP
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-zA-Z0-9_-]+\.(png|jpe?g|webp|gif)$/.test(filename)) {
      res.status(400).end();
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, filename);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // Public contact form submission (rate-limited to prevent inbox flooding)
  app.post('/api/contact', (req, res) => {
    if (
      !checkRateLimit(
        req,
        res,
        contactAttempts,
        10,
        'Too many messages sent. Please wait a few minutes and try again.'
      )
    ) {
      return;
    }
    const name = sanitizeText(req.body?.name, '', 120);
    const email = sanitizeText(req.body?.email, '', 160);
    const subject = sanitizeText(req.body?.subject, '', 160);
    const message = sanitizeText(req.body?.message, '', 3000);

    if (!name || !email || !subject || !message) {
      res.status(400).json({error: 'Please complete all fields before sending your message.'});
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({error: 'Please enter a valid email address.'});
      return;
    }

    const record: ContactMessage = {
      id: `msg-${crypto.randomUUID()}`,
      name,
      email,
      subject,
      message,
      sentAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const store = readStore();
    store.messages = [record, ...store.messages].slice(0, 200);
    writeStore(store);

    res.status(201).json({message: record});
  });

  // Admin auth status
  app.get('/api/admin/status', (_req, res) => {
    const envCreds = getEnvAdminCredentials();
    const stored = readAdminAuth();
    const usingEnv = Boolean(envCreds);
    const configured = usingEnv || Boolean(stored);
    res.json({
      configured,
      bootstrapAllowed: !configured,
      usingEnv,
    });
  });

  // First-run one-time admin account claim (only allowed when env secrets unset and no hash saved)
  app.post('/api/admin/setup', (req, res) => {
    if (!checkRateLimit(req, res)) return;
    if (getEnvAdminCredentials() || readAdminAuth()) {
      res.status(409).json({error: 'Admin account is already configured. Please sign in.'});
      return;
    }

    const username = sanitizeText(req.body?.username, '', 60);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (username.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
      res
        .status(400)
        .json({error: 'Username must be at least 3 characters (letters, numbers, . _ -).'});
      return;
    }
    if (password.length < 8) {
      res.status(400).json({error: 'Password must be at least 8 characters long.'});
      return;
    }

    const {salt, hash} = hashPassword(password);
    const authData: StoredAdminAuth = {
      username,
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    try {
      // Exclusive file creation prevents concurrent first-run requests from overwriting credentials.
      fs.writeFileSync(AUTH_PATH, JSON.stringify(authData, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
        flag: 'wx',
      });
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code === 'EEXIST') {
        res.status(409).json({error: 'Admin account is already configured. Please sign in.'});
        return;
      }
      throw err;
    }

    const token = createSession(username);
    res.status(201).json({token, username});
  });

  // Admin sign in
  app.post('/api/admin/login', (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const username = sanitizeText(req.body?.username, '', 60);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const userOk = safeEqualString(username, envCreds.username);
      const passOk = safeEqualString(password, envCreds.password);
      if (!userOk || !passOk) {
        res.status(401).json({error: 'Invalid username or password.'});
        return;
      }
      const token = createSession(envCreds.username);
      res.json({token, username: envCreds.username});
      return;
    }

    const stored = readAdminAuth();
    if (!stored) {
      res.status(403).json({error: 'Admin account not configured yet. Please complete setup.'});
      return;
    }

    const {hash} = hashPassword(password, stored.salt);
    const userOk = safeEqualString(username, stored.username);
    const passOk = safeEqualString(hash, stored.hash);
    if (!userOk || !passOk) {
      res.status(401).json({error: 'Invalid username or password.'});
      return;
    }

    const token = createSession(stored.username);
    res.json({token, username: stored.username});
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ok: true});
  });

  app.get('/api/admin/me', requireAdmin, (req, res) => {
    const token = getBearerToken(req)!;
    const session = sessions.get(token)!;
    res.json({username: session.username});
  });

  // Protected CMS update
  app.put('/api/site-content', requireAdmin, (req, res) => {
    if (!req.body || typeof req.body.content !== 'object' || req.body.content === null) {
      res.status(400).json({error: 'Invalid content payload.'});
      return;
    }
    const store = readStore();
    const updated = mergeWithDefaults(req.body.content as Partial<SiteContent>);
    store.content = updated;
    writeStore(store);
    res.json({content: updated});
  });

  app.post('/api/site-content/reset', requireAdmin, (_req, res) => {
    const store = readStore();
    store.content = cloneDefaultContent();
    writeStore(store);
    res.json({content: store.content});
  });

  // Protected image upload with strict MIME + magic-byte checks
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({error: 'Please upload a valid PNG, JPG, WEBP, or GIF image.'});
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({error: 'Image must be smaller than 4 MB.'});
      return;
    }
    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({error: 'File contents did not match a supported image format.'});
      return;
    }
    const filename = `asset-${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.resolve(UPLOAD_DIR, filename);
    if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({error: 'Invalid upload destination.'});
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({url: `/api/uploads/${filename}`});
  });

  // Protected contact inbox routes
  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({messages: store.messages});
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const store = readStore();
    const before = store.messages.length;
    store.messages = store.messages.filter((msg) => msg.id !== id);
    if (store.messages.length === before) {
      res.status(404).json({error: 'Message not found.'});
      return;
    }
    writeStore(store);
    res.json({ok: true});
  });

  // Vite middleware in dev, static dist in production
  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
