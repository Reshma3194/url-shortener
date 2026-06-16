export type HashAlgorithm = 'base62_counter' | 'base62_hash' | 'random_hex';

export interface ShortUrl {
  id: string; // The short code (e.g. "x7gA")
  originalUrl: string;
  title?: string;
  customAlias?: string;
  algorithm: HashAlgorithm;
  createdAt: string;
  clicks: number;
}

export interface ClickAnalytic {
  id: string; // Click ID
  urlId: string; // Reference to ShortUrl.id
  timestamp: string;
  ip: string;
  userAgent: string;
  referrer: string;
  country: string;
  device: 'Desktop' | 'Mobile' | 'Tablet' | 'Other';
  browser: string;
  os: string;
}

export interface URLShortenerStats {
  totalUrls: number;
  totalClicks: number;
  clicksToday: number;
  devices: { name: string; value: number }[];
  referrers: { name: string; value: number }[];
  countries: { name: string; value: number }[];
  clicksOverTime: { date: string; count: number }[];
}
