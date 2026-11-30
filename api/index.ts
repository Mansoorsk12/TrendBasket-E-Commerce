import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';

const COOKIE_NAME = 'shopease_token';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

// Read JWT signing key from environment or generate an ephemeral key in memory.
const JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

if (IS_VERCEL && (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16)) {
  console.warn(
    '[TrendBasket] JWT_SECRET is not configured in Vercel environment variables. Using an ephemeral key; set JWT_SECRET (>= 16 chars) for persistent sessions across serverless instances.'
  );
}

function resolveDataDir(): string {
  if (IS_VERCEL) {
    return path.join(os.tmpdir(), 'trendbasket-data');
  }
  return path.resolve(process.cwd(), '.data');
}

const DATA_DIR = resolveDataDir();
const DB_FILE = path.resolve(DATA_DIR, 'shopease-db.json');

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface StoredOrderItem {
  id: number | string;
  name: string;
  price: number;
  quantity: number;
  category: string;
  image?: string;
  visualType?: string;
}

export interface StoredOrder {
  id: string;
  userId: string;
  customerName: string;
  shippingAddress: string;
  items: StoredOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  createdAt: string;
}

interface DatabaseShape {
  users: StoredUser[];
  orders: StoredOrder[];
}

interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

function readDatabase(): DatabaseShape {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { users: [], orders: [] };
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return { users: [], orders: [] };
  }
}

function writeDatabase(data: DatabaseShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    createdAt: user.createdAt,
  };
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const passwordSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, passwordSalt, 64).toString('hex');
  return { hash: derived, salt: passwordSalt };
}

function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const { hash } = hashPassword(password, storedSalt);
  const hashBuffer = Buffer.from(hash, 'hex');
  const storedBuffer = Buffer.from(storedHash, 'hex');
  if (hashBuffer.length !== storedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(hashBuffer, storedBuffer);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + '='.repeat(padLength), 'base64').toString('utf8');
}

function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  };
  const headerPart = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadPart = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${headerPart}.${payloadPart}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

function verifyJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    const [headerPart, payloadPart, signaturePart] = parts;
    const header = JSON.parse(base64UrlDecode(headerPart));
    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      return null;
    }
    const signingInput = `${headerPart}.${payloadPart}`;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest()
    );
    const sigBuf = Buffer.from(signaturePart);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const payload = JSON.parse(base64UrlDecode(payloadPart)) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) {
    return cookies;
  }
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    const value = pair.slice(eqIndex + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(value);
    }
  }
  return cookies;
}

function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return req.secure;
}

function setAuthCookie(req: Request, res: Response, token: string): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${TOKEN_TTL_SECONDS}`,
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearAuthCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function extractToken(req: Request): string | null {
  const authHeader = req.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[COOKIE_NAME] || null;
}

function verifyMutationOrigin(req: Request): boolean {
  const authHeader = req.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return true;
  }
  if (req.get('x-requested-with') === 'ShopEase') {
    return true;
  }
  const origin = req.get('origin');
  const host = req.get('x-forwarded-host') || req.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  return false;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const payload = verifyJwt(token);
  if (!payload) {
    clearAuthCookie(req, res);
    res.status(401).json({ error: 'Your session has expired or is invalid. Please log in again.' });
    return;
  }
  const db = readDatabase();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    clearAuthCookie(req, res);
    res.status(401).json({ error: 'Account not found. Please log in again.' });
    return;
  }
  req.authUser = user;
  next();
}

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Restore original /api/* route path when Vercel rewrites /api/:path* to /api/index.ts
  app.use((req: Request, _res: Response, next: NextFunction) => {
    const rawRewritePath = req.query?.__vercel_path;
    const rewrittenPath = Array.isArray(rawRewritePath)
      ? rawRewritePath.join('/')
      : typeof rawRewritePath === 'string'
        ? rawRewritePath
        : '';

    if (rewrittenPath) {
      const cleanPath = rewrittenPath.replace(/^\/+/, '');
      const queryPart = req.url.includes('?') ? req.url.split('?')[1] : '';
      const searchParams = new URLSearchParams(queryPart);
      searchParams.delete('__vercel_path');
      const remainingQs = searchParams.toString();
      req.url = `/api/${cleanPath}${remainingQs ? `?${remainingQs}` : ''}`;
    }
    next();
  });

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Register new user
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const db = readDatabase();
    const existing = db.users.find((u) => u.email === email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      name,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      phone: '',
      address: '',
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDatabase(db);

    const token = signJwt({
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
    });
    setAuthCookie(req, res, token);

    res.status(201).json({
      user: sanitizeUser(newUser),
      token,
    });
  });

  // Login user
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please provide both a valid email and password.' });
      return;
    }

    const db = readDatabase();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
    });
    setAuthCookie(req, res, token);

    res.json({
      user: sanitizeUser(user),
      token,
    });
  });

  // Logout user
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearAuthCookie(req, res);
    res.json({ message: 'Logged out successfully.' });
  });

  // Get authenticated user profile
  app.get('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const token = extractToken(req);
    res.json({
      user: sanitizeUser(user),
      token,
    });
  });

  // Update authenticated user profile
  app.put('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Forbidden request origin.' });
      return;
    }

    const currentUser = req.authUser!;
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : currentUser.name;
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : currentUser.email;
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : currentUser.phone;
    const address =
      typeof req.body?.address === 'string' ? req.body.address.trim() : currentUser.address;

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone.length > 30 || address.length > 240) {
      res.status(400).json({ error: 'Phone or address exceeds maximum length.' });
      return;
    }

    const db = readDatabase();
    const emailTaken = db.users.find((u) => u.email === email && u.id !== currentUser.id);
    if (emailTaken) {
      res.status(409).json({ error: 'That email address is already in use by another account.' });
      return;
    }

    const index = db.users.findIndex((u) => u.id === currentUser.id);
    if (index === -1) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    db.users[index] = {
      ...db.users[index],
      name,
      email,
      phone,
      address,
    };
    writeDatabase(db);

    const updatedToken = signJwt({
      sub: db.users[index].id,
      email: db.users[index].email,
      name: db.users[index].name,
    });
    setAuthCookie(req, res, updatedToken);

    res.json({
      user: sanitizeUser(db.users[index]),
      token: updatedToken,
    });
  });

  // Get authenticated user's order history
  app.get('/api/orders', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = readDatabase();
    const userOrders = db.orders
      .filter((order) => order.userId === req.authUser!.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ orders: userOrders });
  });

  // Save a new order for authenticated user
  app.post('/api/orders', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Forbidden request origin.' });
      return;
    }

    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const customerName =
      typeof req.body?.customerName === 'string' && req.body.customerName.trim()
        ? req.body.customerName.trim().slice(0, 80)
        : req.authUser!.name;
    const shippingAddress =
      typeof req.body?.shippingAddress === 'string'
        ? req.body.shippingAddress.trim().slice(0, 240)
        : '';

    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one item.' });
      return;
    }

    const items: StoredOrderItem[] = rawItems.map((item: Record<string, unknown>) => ({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim().slice(0, 60)
          : Number(item.id) || 0,
      name: typeof item.name === 'string' ? item.name.slice(0, 120) : 'Product',
      price: Math.max(0, Number(item.price) || 0),
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      category: typeof item.category === 'string' ? item.category.slice(0, 60) : 'General',
      image: typeof item.image === 'string' ? item.image.slice(0, 500) : '',
      visualType: typeof item.visualType === 'string' ? item.visualType.slice(0, 40) : '',
    }));

    const subtotal = Math.round(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    );
    const shipping = subtotal >= 1999 || subtotal === 0 ? 0 : 99;
    const total = Math.round(subtotal + shipping);

    const newOrder: StoredOrder = {
      id: `SE-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: req.authUser!.id,
      customerName,
      shippingAddress: shippingAddress || req.authUser!.address || 'Standard Delivery',
      items,
      subtotal,
      shipping,
      total,
      status: 'Order Confirmed',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.orders.unshift(newOrder);
    writeDatabase(db);

    res.status(201).json({ order: newOrder });
  });

  // Structured JSON error handler for API errors
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[TrendBasket API Error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error. Please try again.' });
    }
  });

  return app;
}

const app = createApiApp();
export default app;
