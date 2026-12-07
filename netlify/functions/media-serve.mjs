import { getCmsStore } from '../lib/cms-lib.mjs';

export default async (req, context) => {
  if (req.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const id = String(context.params?.id || '').trim();
  if (!id || !/^[a-zA-Z0-9_\-\.]+$/.test(id)) {
    return new Response('Invalid media ID', { status: 400 });
  }

  const store = getCmsStore();
  const entry = await store.getWithMetadata(`media/${id}`, { type: 'arrayBuffer' });
  if (entry === null || !entry.data) {
    return new Response('Media Not Found', { status: 404 });
  }

  const mime = entry.metadata?.mime || 'image/webp';
  return new Response(entry.data, {
    status: 200,
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=31536000',
      'Netlify-Cache-Tag': `daram-media,media-${id}`
    }
  });
};

export const config = {
  path: '/api/media-file/:id'
};
