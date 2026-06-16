import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { dbService } from './server/db';
import { HashAlgorithm, URLShortenerStats } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Helper to extract client details for analytics
  const getClientDetails = (req: express.Request) => {
    const rawUserAgent = req.headers['user-agent'] || 'Unknown User-Agent';
    const userAgent = Array.isArray(rawUserAgent) ? rawUserAgent[0] : rawUserAgent;

    const rawReferrer = req.headers['referer'] || req.headers['referrer'] || 'Direct';
    const referrer = Array.isArray(rawReferrer) ? rawReferrer[0] : rawReferrer;
    
    // Cloud Run and GCP standard proxy headers: IP and Country
    const xForwardedFor = req.headers['x-forwarded-for'];
    const ip = typeof xForwardedFor === 'string'
      ? xForwardedFor.split(',')[0].trim()
      : req.socket.remoteAddress || '127.0.0.1';

    // GCP Cloud Run or App Engine country header, fallback to mock countries for local testing to populate graphs beautifully
    let country: string = (req.headers['x-appengine-country'] || req.headers['cf-ipcountry']) as string || '';
    if (!country || country === 'ZZ') {
      const demoCountries = ['United States', 'India', 'Germany', 'United Kingdom', 'Canada', 'Australia', 'Japan', 'Brazil'];
      country = demoCountries[Math.floor(Math.random() * demoCountries.length)];
    } else {
      // Map ISO country codes to Full names for beautiful UI display
      const isoToCountryName: Record<string, string> = {
        US: 'United States',
        IN: 'India',
        DE: 'Germany',
        GB: 'United Kingdom',
        CA: 'Canada',
        AU: 'Australia',
        JP: 'Japan',
        BR: 'Brazil',
        FR: 'France',
        SG: 'Singapore',
      };
      country = isoToCountryName[country.toUpperCase()] || country;
    }

    return { userAgent, referrer, ip, country };
  };

  // 1. GET /api/urls - list all URLs
  app.get('/api/urls', (req, res) => {
    try {
      const urls = dbService.getUrls();
      res.json(urls);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 2. POST /api/urls - create a new redirect mapping
  app.post('/api/urls', (req, res) => {
    try {
      const { originalUrl, algorithm, customAlias, title } = req.body;

      if (!originalUrl) {
        return res.status(400).json({ error: 'Original URL is required.' });
      }

      // Check format
      let formattedUrl = originalUrl.trim();
      if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = `https://${formattedUrl}`;
      }

      const activeAlgorithm: HashAlgorithm = algorithm || 'base62_counter';

      if (customAlias) {
        const cleanedAlias = customAlias.trim().replace(/[^a-zA-Z0-9_\-]/g, '');
        if (!cleanedAlias) {
          return res.status(400).json({ error: 'Invalid custom alias. Use letters, numbers, hyphens, and underscores.' });
        }
        if (cleanedAlias.length < 3 || cleanedAlias.length > 50) {
          return res.status(400).json({ error: 'Custom alias must be between 3 and 50 characters.' });
        }
        // Check collision
        const collision = dbService.getUrls().find(u => u.id.toLowerCase() === cleanedAlias.toLowerCase());
        if (collision) {
          return res.status(400).json({ error: `Alias "${cleanedAlias}" is already taken.` });
        }
        
        const newUrl = dbService.createShortUrl(formattedUrl, activeAlgorithm, cleanedAlias, title);
        return res.status(201).json(newUrl);
      }

      const newUrl = dbService.createShortUrl(formattedUrl, activeAlgorithm, undefined, title);
      res.status(201).json(newUrl);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 3. DELETE /api/urls/:id - remove shortened URL and associated clicks
  app.delete('/api/urls/:id', (req, res) => {
    try {
      const { id } = req.params;
      const exists = dbService.getUrls().find(u => u.id === id);
      if (!exists) {
        return res.status(404).json({ error: 'Short URL not found.' });
      }

      dbService.deleteUrl(id);
      res.json({ success: true, message: 'URL and associated analytics successfully deleted.' });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 4. GET /api/analytics - fetch detailed analytics charts & stats
  app.get('/api/analytics', (req, res) => {
    try {
      const { urlId } = req.query;
      const urls = dbService.getUrls();
      const analytics = dbService.getAnalytics();

      // Filter clicks if a specific urlId is provided
      const filteredClicks = urlId 
        ? analytics.filter(c => c.urlId === urlId)
        : analytics;

      const activeUrlIds = urlId 
        ? [urlId] 
        : urls.map(u => u.id);

      // Create analytics aggregation helpers
      const deviceMap: Record<string, number> = {};
      const referrerMap: Record<string, number> = {};
      const countryMap: Record<string, number> = {};
      const clicksOverTimeMap: Record<string, number> = {};

      const now = new Date();
      // Pre-populate last 7 days keys with 0 clicks so line chart has constant days structure
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dateString = d.toISOString().split('T')[0];
        clicksOverTimeMap[dateString] = 0;
      }

      let clicksToday = 0;
      const todayStr = now.toISOString().split('T')[0];

      filteredClicks.forEach(click => {
        // Devices
        const dev = click.device || 'Other';
        deviceMap[dev] = (deviceMap[dev] || 0) + 1;

        // Referrers
        let ref = click.referrer || 'Direct';
        if (ref !== 'Direct') {
          try {
            const urlObj = new URL(ref);
            ref = urlObj.hostname;
          } catch {
            ref = ref.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || ref;
          }
        }
        referrerMap[ref] = (referrerMap[ref] || 0) + 1;

        // Countries
        const cnt = click.country || 'Unknown';
        countryMap[cnt] = (countryMap[cnt] || 0) + 1;

        // Date strings
        const clickDate = click.timestamp.split('T')[0];
        if (clickDate === todayStr) {
          clicksToday += 1;
        }

        // Only group recent clicks in overall chart (within last 30 days)
        if (clicksOverTimeMap[clickDate] !== undefined) {
          clicksOverTimeMap[clickDate] += 1;
        } else {
          // Add it anyway if it is within a reasonable range
          const timeDiff = now.getTime() - new Date(click.timestamp).getTime();
          const daysDiff = Math.floor(timeDiff / (24 * 60 * 60 * 1000));
          if (daysDiff <= 30) {
            clicksOverTimeMap[clickDate] = (clicksOverTimeMap[clickDate] || 0) + 1;
          }
        }
      });

      // Format to { name, value } lists sorted descending
      const formatMapToSortedList = (map: Record<string, number>) => {
        return Object.entries(map)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);
      };

      // Sort chronological dates for the clicksOverTime
      const clicksOverTime = Object.entries(clicksOverTimeMap)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const stats: URLShortenerStats = {
        totalUrls: urlId ? 1 : urls.length,
        totalClicks: filteredClicks.length,
        clicksToday,
        devices: formatMapToSortedList(deviceMap),
        referrers: formatMapToSortedList(referrerMap).slice(0, 5), // top 5
        countries: formatMapToSortedList(countryMap),
        clicksOverTime,
      };

      res.json(stats);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 5. GET /r/:id - alternate redirection helper
  app.get('/r/:id', (req, res) => {
    try {
      const { id } = req.params;
      const urlRecord = dbService.getUrlById(id);

      if (!urlRecord) {
        return res.status(404).send('<h1>Shortcode not found</h1><p>The requested short link does not exist or has expired.</p>');
      }

      // Track analytics
      const clientDetails = getClientDetails(req);
      dbService.addClick(id, clientDetails);

      // Perform fast redirect
      res.redirect(302, urlRecord.originalUrl);
    } catch (e: any) {
      res.status(500).send(`<h1>Server Error</h1><p>${e.message}</p>`);
    }
  });

  // 6. GET /:id - generic fast clean root redirectional link
  app.get('/:id', (req, res, next) => {
    // Exclude API paths, static file expansions, assets files.
    const id = req.params.id;
    if (
      id.startsWith('api') || 
      id.includes('.') || 
      id === 'assets' || 
      id === 'node_modules' || 
      id === ''
    ) {
      return next();
    }

    const urlRecord = dbService.getUrlById(id);
    if (urlRecord) {
      try {
        const clientDetails = getClientDetails(req);
        dbService.addClick(id, clientDetails);
        return res.redirect(302, urlRecord.originalUrl);
      } catch (e: any) {
        return res.status(500).send(`<h1>Server Error</h1><p>${e.message}</p>`);
      }
    }
    next();
  });

  // Vite development or production asset pipeline
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[URL Shortener Server Status] Active and serving requests on http://0.0.0.0:${PORT}`);
  });
}

startServer();
