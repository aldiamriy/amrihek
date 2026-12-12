// Fungsi Vercel: GET /api/feed mengembalikan kabar promo terbaru (lihat lib/feed.js).
import { getFeed } from '../lib/feed.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const data = await getFeed();
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1800');
    res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'Sumber kabar promo tidak menjawab', detail: String(e.message || e) });
  }
}
