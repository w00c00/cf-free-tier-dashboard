const CF_API = 'https://api.cloudflare.com/client/v4';

const FREE_TIER_LIMITS = {
  workers_requests: { limit: 100000, unit: '次/天', label: 'Workers 请求数' },
  workers_cpu: { limit: 10, unit: '毫秒/请求', label: 'Workers CPU 时间' },
  kv_reads: { limit: 100000, unit: '次/天', label: 'KV 读取次数' },
  kv_writes: { limit: 1000, unit: '次/天', label: 'KV 写入次数' },
  kv_storage: { limit: 10, unit: 'GB', label: 'KV 存储' },
  r2_storage: { limit: 10, unit: 'GB', label: 'R2 存储' },
  r2_class_a: { limit: 1000000, unit: '次/月', label: 'R2 Class A 操作' },
  r2_class_b: { limit: 1000000, unit: '次/月', label: 'R2 Class B 操作' },
  d1_storage: { limit: 5, unit: 'GB', label: 'D1 存储' },
  d1_reads: { limit: 5000000, unit: '次/天', label: 'D1 读取次数' },
  d1_writes: { limit: 100000, unit: '次/天', label: 'D1 写入次数' },
  pages_builds: { limit: 500, unit: '次/月', label: 'Pages 构建次数' },
  images_storage: { limit: 5, unit: 'GB', label: 'Images 存储' },
  images_transforms: { limit: 5000, unit: '次/月', label: 'Images 变换次数' },
  ai_requests: { limit: 10000, unit: '次/天', label: 'AI 推理请求' },
};

async function cfFetch(env, path, options = {}) {
  const resp = await fetch(`${CF_API}${path}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${env.CF_API_TOKEN}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const data = await resp.json();
  if (!data.success) {
    throw new Error(`CF API error: ${JSON.stringify(data.errors)}`);
  }
  return data.result;
}

async function fetchWorkersUsage(env) {
  const now = new Date();
  const since = new Date(now - 24 * 60 * 60 * 1000).toISOString();

  try {
    const result = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/workers/scripts`);
    const scripts = result || [];

    let totalRequests = 0;
    for (const script of scripts) {
      try {
        const analytics = await cfFetch(
          env,
          `/accounts/${env.CF_ACCOUNT_ID}/workers/scripts/${script.id}/analytics?since=${since}&period=all`
        );
        if (analytics?.data?.requests) {
          totalRequests += analytics.data.requests;
        }
      } catch (e) {
        // analytics may not be available for all scripts
      }
    }

    return {
      workers_requests: { value: totalRequests, limit: FREE_TIER_LIMITS.workers_requests.limit, unit: FREE_TIER_LIMITS.workers_requests.unit, label: FREE_TIER_LIMITS.workers_requests.label },
      workers_count: { value: scripts.length, limit: 100, unit: '个', label: 'Workers 数量' },
    };
  } catch (e) {
    return { workers_requests: { value: 0, limit: FREE_TIER_LIMITS.workers_requests.limit, unit: FREE_TIER_LIMITS.workers_requests.unit, label: FREE_TIER_LIMITS.workers_requests.label, error: e.message } };
  }
}

async function fetchKVUsage(env) {
  try {
    const namespaces = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/storage/kv/namespaces`);
    let totalKeys = 0;
    let totalSize = 0;

    for (const ns of namespaces || []) {
      try {
        const keys = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/storage/kv/namespaces/${ns.id}/keys?cursor=`);
        totalKeys += keys?.length || 0;
      } catch (e) {}
    }

    return {
      kv_storage: { value: totalSize / (1024 * 1024 * 1024), limit: FREE_TIER_LIMITS.kv_storage.limit, unit: FREE_TIER_LIMITS.kv_storage.unit, label: FREE_TIER_LIMITS.kv_storage.label },
      kv_namespaces: { value: namespaces?.length || 0, limit: 100, unit: '个', label: 'KV 命名空间' },
    };
  } catch (e) {
    return { kv_storage: { value: 0, limit: 10, unit: 'GB', label: 'KV 存储', error: e.message } };
  }
}

async function fetchR2Usage(env) {
  try {
    const buckets = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/r2/buckets`);
    let totalSize = 0;
    let objectCount = 0;

    for (const bucket of buckets?.buckets || []) {
      try {
        const details = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/r2/buckets/${bucket.name}`);
        totalSize += details?.size || 0;
        objectCount += details?.objectCount || 0;
      } catch (e) {}
    }

    return {
      r2_storage: { value: totalSize / (1024 * 1024 * 1024), limit: FREE_TIER_LIMITS.r2_storage.limit, unit: FREE_TIER_LIMITS.r2_storage.unit, label: FREE_TIER_LIMITS.r2_storage.label },
      r2_objects: { value: objectCount, limit: Infinity, unit: '个', label: 'R2 对象数' },
      r2_buckets: { value: buckets?.buckets?.length || 0, limit: 1000, unit: '个', label: 'R2 存储桶' },
    };
  } catch (e) {
    return { r2_storage: { value: 0, limit: 10, unit: 'GB', label: 'R2 存储', error: e.message } };
  }
}

async function fetchD1Usage(env) {
  try {
    const databases = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/d1/database`);
    let totalSize = 0;

    for (const db of databases || []) {
      try {
        const info = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/d1/database/${db.uuid}`);
        totalSize += info?.file_size || 0;
      } catch (e) {}
    }

    return {
      d1_storage: { value: totalSize / (1024 * 1024 * 1024), limit: FREE_TIER_LIMITS.d1_storage.limit, unit: FREE_TIER_LIMITS.d1_storage.unit, label: FREE_TIER_LIMITS.d1_storage.label },
      d1_databases: { value: databases?.length || 0, limit: 50000, unit: '个', label: 'D1 数据库' },
    };
  } catch (e) {
    return { d1_storage: { value: 0, limit: 5, unit: 'GB', label: 'D1 存储', error: e.message } };
  }
}

async function fetchPagesUsage(env) {
  try {
    const projects = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/pages/projects`);
    return {
      pages_projects: { value: projects?.length || 0, limit: 500, unit: '个', label: 'Pages 项目' },
    };
  } catch (e) {
    return { pages_projects: { value: 0, limit: 500, unit: '个', label: 'Pages 项目', error: e.message } };
  }
}

async function fetchImagesUsage(env) {
  try {
    const accounts = await cfFetch(env, `/accounts/${env.CF_ACCOUNT_ID}/images/v2`);
    return {
      images_variants: { value: accounts?.variants?.length || 0, limit: 20, unit: '个', label: 'Images 变体' },
    };
  } catch (e) {
    return { images_variants: { value: 0, limit: 20, unit: '个', label: 'Images 变体', error: e.message } };
  }
}

async function fetchAIUsage(env) {
  const now = new Date();
  const since = new Date(now - 24 * 60 * 60 * 1000);
  const sinceStr = since.toISOString().slice(0, 10);
  const untilStr = now.toISOString().slice(0, 10);

  try {
    const resp = await fetch(`${CF_API}/graphql`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `query {
          viewer {
            accounts(filter: {accountId: "${env.CF_ACCOUNT_ID}"}) {
              workersAIQueriesAdaptiveGroups(
                filter: {date_geq: "${sinceStr}", date_leq: "${untilStr}"}
                limit: 1
              ) {
                count
              }
            }
          }
        }`,
      }),
    });
    const data = await resp.json();
    const count = data?.data?.viewer?.accounts?.[0]?.workersAIQueriesAdaptiveGroups?.[0]?.count || 0;
    return {
      ai_requests: { value: count, limit: 10000, unit: '次/天', label: 'AI 推理请求' },
    };
  } catch (e) {
    return { ai_requests: { value: 0, limit: 10000, unit: '次/天', label: 'AI 推理请求', error: e.message } };
  }
}

export async function fetchAllUsage(env) {
  const [workers, kv, r2, d1, pages, images, ai] = await Promise.all([
    fetchWorkersUsage(env),
    fetchKVUsage(env),
    fetchR2Usage(env),
    fetchD1Usage(env),
    fetchPagesUsage(env),
    fetchImagesUsage(env),
    fetchAIUsage(env),
  ]);

  return { ...workers, ...kv, ...r2, ...d1, ...pages, ...images, ...ai };
}

export async function handleApiRoute(env, action, params = {}) {
  try {
    switch (action) {
      case 'usage': {
        const usage = await fetchAllUsage(env);
        // Save to history
        for (const [key, data] of Object.entries(usage)) {
          if (data.value !== undefined && data.limit !== undefined && data.limit !== Infinity) {
            try {
              await env.DB.prepare(
                'INSERT INTO usage_history (service, metric, value, limit_value, unit) VALUES (?, ?, ?, ?, ?)'
              ).bind(key, data.label, data.value, data.limit, data.unit).run();
            } catch (e) {}
          }
        }
        return Response.json({ success: true, data: usage, freeTierLimits: FREE_TIER_LIMITS });
      }

      case 'history': {
        const { service, hours } = params;
        let query = 'SELECT * FROM usage_history';
        const binds = [];
        if (service) {
          query += ' WHERE service = ?';
          binds.push(service);
        }
        query += ' ORDER BY checked_at DESC LIMIT 200';
        const result = await env.DB.prepare(query).bind(...binds).all();
        return Response.json({ success: true, data: result.results });
      }

      case 'getAlerts': {
        const result = await env.DB.prepare('SELECT * FROM alert_rules ORDER BY service').all();
        return Response.json({ success: true, data: result.results });
      }

      case 'saveAlert': {
        const { id, service, metric, threshold_percent, enabled } = params;
        if (id) {
          await env.DB.prepare(
            'UPDATE alert_rules SET service=?, metric=?, threshold_percent=?, enabled=? WHERE id=?'
          ).bind(service, metric, threshold_percent, enabled ? 1 : 0, id).run();
        } else {
          await env.DB.prepare(
            'INSERT INTO alert_rules (service, metric, threshold_percent, enabled) VALUES (?, ?, ?, ?)'
          ).bind(service, metric, threshold_percent, enabled ? 1 : 0).run();
        }
        return Response.json({ success: true });
      }

      case 'deleteAlert': {
        const { id } = params;
        await env.DB.prepare('DELETE FROM alert_rules WHERE id=?').bind(id).run();
        return Response.json({ success: true });
      }

      case 'getConfig': {
        const config = await env.SETTINGS_KV.get('config', { type: 'json' });
        return Response.json({ success: true, data: config || {} });
      }

      case 'saveConfig': {
        await env.SETTINGS_KV.put('config', JSON.stringify(params));
        return Response.json({ success: true });
      }

      default:
        return Response.json({ success: false, error: 'Unknown action' }, { status: 400 });
    }
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}
