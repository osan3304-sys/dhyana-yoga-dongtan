import { CONTENT_KEYS, getCmsStore, getLiveWithMeta } from '../lib/cms-lib.mjs';
import { stripScheduleTeachers } from '../lib/schedule-privacy.mjs';

function cachedJsonResponse(payload, tags) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=3600, must-revalidate',
      'Netlify-Cache-Tag': tags.join(',')
    }
  });
}

export default async (req, context) => {
  if (req.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const url = new URL(req.url);
  const store = getCmsStore();

  // Single aggregated bundle for index.html to minimize API invocations
  if (url.pathname === '/api/public/bundle') {
    const [home, schedule, popup, settings, stories] = await Promise.all([
      getLiveWithMeta(store, 'home'),
      getLiveWithMeta(store, 'schedule'),
      getLiveWithMeta(store, 'popup'),
      getLiveWithMeta(store, 'settings'),
      getLiveWithMeta(store, 'stories')
    ]);

    return cachedJsonResponse(
      {
        home: home.data,
        schedule: stripScheduleTeachers(schedule.data),
        popup: popup.data,
        settings: settings.data,
        stories: stories.data
      },
      ['daram-public', 'daram-home', 'daram-schedule', 'daram-popup', 'daram-settings', 'daram-stories']
    );
  }

  const key = context.params?.key || '';
  if (!CONTENT_KEYS.includes(key)) {
    return new Response(JSON.stringify({ error: 'UNKNOWN_KEY' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  const doc = await getLiveWithMeta(store, key);
  const payload = key === 'schedule' ? stripScheduleTeachers(doc.data) : doc.data;
  return cachedJsonResponse(payload, ['daram-public', `daram-${key}`]);
};

export const config = {
  path: ['/api/public/bundle', '/api/public/:key']
};
