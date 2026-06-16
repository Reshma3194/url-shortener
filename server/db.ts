import fs from 'fs';
import path from 'path';
import { ShortUrl, ClickAnalytic, HashAlgorithm } from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface DatabaseSchema {
  urls: ShortUrl[];
  analytics: ClickAnalytic[];
  counter: number;
}

// Global base62 alphabet
const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Hashing functions representing classic algorithms
export function encodeBase62(num: number): string {
  let result = '';
  let n = num;
  if (n === 0) return '0';
  while (n > 0) {
    result = BASE62_CHARS[n % 62] + result;
    n = Math.floor(n / 62);
  }
  return result;
}

export function djb2Hash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  // Convert to positive 32-bit integer and base62 encode
  const positiveHash = Math.abs(hash) >>> 0;
  return encodeBase62(positiveHash).substring(0, 7);
}

export function generateRandomHex(length: number = 6): string {
  const chars = '0123456789abcdef';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function initializeDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse database file, resetting to default seeds.', e);
    }
  }

  // Generate high-quality seed data representing clicks over the past 7 days
  const now = new Date();
  const seedUrls: ShortUrl[] = [
    {
      id: 'g4',
      originalUrl: 'https://google.com',
      title: 'Google - Search Engine',
      algorithm: 'base62_counter',
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      clicks: 142,
    },
    {
      id: 'hacker-news',
      originalUrl: 'https://news.ycombinator.com',
      title: 'Hacker News',
      customAlias: 'hacker-news',
      algorithm: 'base62_hash',
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      clicks: 298,
    },
    {
      id: 'github',
      originalUrl: 'https://github.com/trending',
      title: 'GitHub Trending Repositories',
      customAlias: 'github',
      algorithm: 'random_hex',
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      clicks: 85,
    },
  ];

  const seedAnalytics: ClickAnalytic[] = [];
  const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Desktop', 'Desktop', 'Mobile', 'Tablet'];
  const referrers = ['https://t.co/', 'https://news.ycombinator.com/', 'Direct', 'https://github.com/', 'https://linkedin.com/'];
  const countries = ['United States', 'India', 'Germany', 'United Kingdom', 'Canada', 'Australia', 'Japan', 'Brazil'];
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
  const osList = ['Windows', 'macOS', 'iOS', 'Android', 'Linux'];

  // Seed clicks spread over the last 7 days
  seedUrls.forEach((url) => {
    const totalClicks = url.clicks;
    const urlCreatedTime = new Date(url.createdAt).getTime();
    const timeSpan = now.getTime() - urlCreatedTime;

    for (let i = 0; i < totalClicks; i++) {
      const clickTime = new Date(urlCreatedTime + Math.random() * timeSpan);
      
      const rDev = devices[Math.floor(Math.random() * devices.length)];
      const rRef = referrers[Math.floor(Math.random() * referrers.length)];
      const rCountry = countries[Math.floor(Math.random() * countries.length)];
      const rBrowser = browsers[Math.floor(Math.random() * browsers.length)];
      const rOS = osList[Math.floor(Math.random() * osList.length)];

      seedAnalytics.push({
        id: `click-${url.id}-${i}`,
        urlId: url.id,
        timestamp: clickTime.toISOString(),
        ip: `192.168.1.${Math.floor(Math.random() * 254) + 1}`,
        userAgent: `Mozilla/5.0 (${rOS === 'macOS' ? 'Macintosh; Intel Mac OS X 10_15_7' : rOS === 'Windows' ? 'Windows NT 10.0; Win64; x64' : rOS === 'iOS' ? 'iPhone; CPU iPhone OS 16_0 like Mac OS X' : 'Linux; Android 13'}) AppleWebKit/537.36 (KHTML, like Gecko) ${rBrowser}/114.0.0.0 Safari/537.36`,
        referrer: rRef,
        country: rCountry,
        device: rDev,
        browser: rBrowser,
        os: rOS,
      });
    }
  });

  const initialDB: DatabaseSchema = {
    urls: seedUrls,
    analytics: seedAnalytics,
    counter: 10000,
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
  return initialDB;
}

let db = initializeDatabase();

function saveDatabase() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export const dbService = {
  getUrls(): ShortUrl[] {
    return db.urls;
  },

  getAnalytics(): ClickAnalytic[] {
    return db.analytics;
  },

  getUrlById(id: string): ShortUrl | undefined {
    return db.urls.find(u => u.id === id);
  },

  createShortUrl(originalUrl: string, algorithm: HashAlgorithm, customAlias?: string, title?: string): ShortUrl {
    let id = '';

    if (customAlias) {
      if (db.urls.find(u => u.id.toLowerCase() === customAlias.toLowerCase())) {
        throw new Error('Custom alias already in use.');
      }
      id = customAlias.trim();
    } else {
      if (algorithm === 'base62_counter') {
        db.counter += 1;
        id = encodeBase62(db.counter);
      } else if (algorithm === 'base62_hash') {
        // Compute DJB2 hash of original URL concatenated with timestamp (to ensure unique shortcode even if original URL is requested multiple times)
        id = djb2Hash(originalUrl + Date.now().toString());
      } else {
        id = generateRandomHex(6);
      }

      // Safeguard against collision (rare, but good standard data structures defense)
      while (db.urls.find(u => u.id === id)) {
        if (algorithm === 'base62_counter') {
          db.counter += 1;
          id = encodeBase62(db.counter);
        } else if (algorithm === 'base62_hash') {
          id = djb2Hash(originalUrl + Math.random().toString());
        } else {
          id = generateRandomHex(6);
        }
      }
    }

    const newUrl: ShortUrl = {
      id,
      originalUrl,
      title: title || originalUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'Webpage',
      customAlias: customAlias || undefined,
      algorithm,
      createdAt: new Date().toISOString(),
      clicks: 0,
    };

    db.urls.unshift(newUrl); // Store in prepended order
    saveDatabase();
    return newUrl;
  },

  addClick(urlId: string, clientDetails: Partial<ClickAnalytic>): ClickAnalytic {
    const url = db.urls.find(u => u.id === urlId);
    if (!url) throw new Error('URL not found');

    url.clicks += 1;

    // Detect browser, OS, and device type from user-agent
    const ua = clientDetails.userAgent || '';
    let browser = 'Other';
    if (ua.includes('Firefox')) {
      browser = 'Firefox';
    } else if (ua.includes('Chrome') || ua.includes('Chromium')) {
      browser = 'Chrome';
    } else if (ua.includes('Safari')) {
      browser = 'Safari';
    } else if (ua.includes('Edge')) {
      browser = 'Edge';
    }

    let os = 'Other';
    if (ua.includes('Windows')) {
      os = 'Windows';
    } else if (ua.includes('Macintosh') || ua.includes('Mac OS X')) {
      os = 'macOS';
    } else if (ua.includes('Android')) {
      os = 'Android';
    } else if (ua.includes('iPhone') || ua.includes('iPad')) {
      os = 'iOS';
    } else if (ua.includes('Linux')) {
      os = 'Linux';
    }

    let device: 'Desktop' | 'Mobile' | 'Tablet' | 'Other' = 'Desktop';
    if (/tablet|ipad|playbook|silk/i.test(ua)) {
      device = 'Tablet';
    } else if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile/i.test(ua)) {
      device = 'Mobile';
    } else if (/macintosh|windows|linux/i.test(ua)) {
      device = 'Desktop';
    }

    const click: ClickAnalytic = {
      id: `click-${Date.now()}-${generateRandomHex(4)}`,
      urlId,
      timestamp: new Date().toISOString(),
      ip: clientDetails.ip || '127.0.0.1',
      userAgent: ua,
      referrer: clientDetails.referrer || 'Direct',
      country: clientDetails.country || 'United States',
      device,
      browser,
      os,
    };

    db.analytics.push(click);
    saveDatabase();
    return click;
  },

  deleteUrl(id: string): void {
    db.urls = db.urls.filter(u => u.id !== id);
    db.analytics = db.analytics.filter(c => c.urlId !== id);
    saveDatabase();
  }
};
