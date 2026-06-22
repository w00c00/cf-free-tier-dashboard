import { handleApiRoute } from './cf-api.js';
import { checkAlerts } from './alerts.js';
import { getDashboardHTML } from './dashboard.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/' || path === '/index.html') {
      return new Response(getDashboardHTML(), {
        headers: { 'Content-Type': 'text/html;charset=utf-8' },
      });
    }

    if (path === '/api/usage') {
      return handleApiRoute(env, 'usage');
    }

    if (path === '/api/usage/history') {
      const service = url.searchParams.get('service');
      const hours = parseInt(url.searchParams.get('hours') || '24');
      return handleApiRoute(env, 'history', { service, hours });
    }

    if (path === '/api/alerts' && request.method === 'GET') {
      return handleApiRoute(env, 'getAlerts');
    }

    if (path === '/api/alerts' && request.method === 'POST') {
      const body = await request.json();
      return handleApiRoute(env, 'saveAlert', body);
    }

    if (path === '/api/alerts/delete' && request.method === 'POST') {
      const body = await request.json();
      return handleApiRoute(env, 'deleteAlert', body);
    }

    if (path === '/api/config' && request.method === 'GET') {
      return handleApiRoute(env, 'getConfig');
    }

    if (path === '/api/config' && request.method === 'POST') {
      const body = await request.json();
      return handleApiRoute(env, 'saveConfig', body);
    }

    return new Response('Not Found', { status: 404 });
  },

  async scheduled(event, env) {
    await checkAlerts(env);
  },
};
