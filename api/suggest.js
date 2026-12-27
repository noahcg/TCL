import { handleSuggestion } from '../src/server/suggestion-request.mjs';
import { suggestionNotifier, suggestionStore } from '../src/server/suggestion-store.mjs';

// Bound log volume per warm instance. Keep all request data out of diagnostics.
const lastReport = new Map();
function report(event) {
  const now = Date.now();
  if (now - (lastReport.get(event) ?? 0) < 60_000) return;
  lastReport.set(event, now);
  console.warn(JSON.stringify({ component: 'suggestion_intake', event }));
}

export function suggestionEndpoint(env = process.env, fetcher = fetch, log = report) {
  return async request => {
    const target = env.VERCEL_TARGET_ENV || env.VERCEL_ENV;
    const production = env.VERCEL === '1' && target === 'production';
    const preview = env.VERCEL === '1' && target && target !== 'production';
    const origins = production
      ? [env.TCL_SITE_URL, env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`,
        ...(env.TCL_SUGGEST_ORIGINS ?? '').split(',')]
        .filter(Boolean).map(value => value.trim().replace(/\/$/, '')).filter(value => value.startsWith('https://'))
      : [new URL(request.url).origin];
    return handleSuggestion(request, { origins, report: log, async accept(data) {
      if (preview) return;
      if (!production) throw new Error('Vercel environment unavailable');
      const store = suggestionStore(env, fetcher);
      const notify = suggestionNotifier(env, fetcher);
      // Vercel overwrites this header on direct ingress. Do not read alternate client-supplied headers.
      const { id, status } = await store.save(data, request.headers.get('x-forwarded-for'), Boolean(notify));
      if (status !== 'notify') {
        if (['filtered', 'deferred', 'duplicate'].includes(status)) log(status);
        return status;
      }
      if (notify && !await notify(id, data)) {
        log('notification_unavailable');
        try { await store.pauseMail(); } catch { log('notification_pause_failed'); }
      }
    } });
  };
}

export default { fetch: suggestionEndpoint() };
