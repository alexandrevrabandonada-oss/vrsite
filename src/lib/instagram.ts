import fs from 'fs/promises';
import path from 'path';

type RawPost = {
  id: string;
  caption?: string;
  media_url: string;
  thumbnail_url?: string | null;
  media_type: 'IMAGE'|'VIDEO'|'CAROUSEL_ALBUM';
  username?: string;
  permalink?: string;
  timestamp?: string | null;
};

const FIELDS = [
  'id',
  'caption',
  'media_url',
  'thumbnail_url',
  'permalink',
  'username',
  'timestamp',
  'media_type',
  'children{media_url,thumbnail_url,media_type,id}'
].join(',');

const GRAPH_VERSION = process.env.INSTAGRAM_GRAPH_VERSION || '20.0';
const USER_ID = process.env.INSTAGRAM_USER_ID;
const TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;

function normalize(items: any[]): RawPost[] {
  return (items || []).map((p: any) => ({
    id: String(p.id),
    caption: p.caption || '',
    media_url: p.media_url || p.thumbnail_url || '',
    thumbnail_url: p.thumbnail_url || null,
    media_type: p.media_type || 'IMAGE',
    username: p.username || '',
    permalink: p.permalink || '',
    timestamp: p.timestamp || null,
  }));
}

export async function getPostsGraph({ limit = 9, id }: { limit?: number; id?: string }) {
  try {
    if (!USER_ID || !TOKEN) {
      return { source: 'file', items: [] as RawPost[] };
    }

    const base = `https://graph.facebook.com/v${GRAPH_VERSION}`;
    let url: string;
    if (id) {
      url = `${base}/${id}?fields=${encodeURIComponent(FIELDS)}&access_token=${TOKEN}`;
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) throw new Error('graph fail');
      const j = await r.json();
      return { source: 'graph', items: normalize([j]) };
    }

    url = `${base}/${USER_ID}/media?fields=${encodeURIComponent(FIELDS)}&limit=${limit}&access_token=${TOKEN}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('graph fail');
    const json = await res.json();
    return { source: 'graph', items: normalize(json.data || []) };
  } catch {
    return { source: 'file', items: [] as RawPost[] };
  }
}

export async function getPostsFromFallback({ limit = 9, id }: { limit?: number; id?: string }) {
  const file = path.join(process.cwd(), 'public', 'data', 'instagram_fallback.json');
  try {
    const raw = await fs.readFile(file, 'utf8');
    const j = JSON.parse(raw);
    let items: RawPost[] = normalize(j.items || []);
    if (id) items = items.filter(p => p.id === String(id));
    return { source: 'file', items: items.slice(0, limit) };
  } catch {
    return { source: 'file', items: [] as RawPost[] };
  }
}
