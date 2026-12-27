/* ==========================================================================
   ATHARVA'S HERO HQ — Private Google Sheets Sync + Offline Queue
   ========================================================================== */

window.HeroSync = (() => {
  const STORAGE_KEYS = {
    CREDS: 'atharva_hq_sync_creds_v1',
    QUEUE: 'atharva_hq_sync_queue_v1',
    LAST_SYNC: 'atharva_hq_last_sync_v1'
  };

  function getCreds() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CREDS) || '{}');
    } catch {
      return {};
    }
  }

  function saveCreds(url, key) {
    const clean = {
      url: String(url || '').trim(),
      key: String(key || '').trim()
    };
    localStorage.setItem(STORAGE_KEYS.CREDS, JSON.stringify(clean));
    return clean;
  }

  function isConfigured() {
    const c = getCreds();
    return Boolean(c.url && c.key);
  }

  function getQueue() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.QUEUE) || '[]');
    } catch {
      return [];
    }
  }

  function setQueue(arr) {
    localStorage.setItem(STORAGE_KEYS.QUEUE, JSON.stringify(arr));
  }

  function getLastSync() {
    return localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || null;
  }

  async function postRaw(action, payload) {
    const creds = getCreds();
    if (!creds.url || !creds.key) {
      throw new Error('Google Sheets URL and Access Key not configured.');
    }
    // Use text/plain to prevent iOS Safari CORS preflight OPTIONS failure on Apps Script
    const resp = await fetch(creds.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        key: creds.key,
        action,
        payload
      })
    });
    const text = await resp.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Unexpected response from Apps Script. Check deployment permissions.');
    }
    if (!data.ok) {
      throw new Error(data.error || 'Sync rejected by Google Apps Script.');
    }
    return data;
  }

  async function pullAll() {
    const creds = getCreds();
    if (!creds.url || !creds.key) {
      return { ok: false, unconfigured: true };
    }
    const sep = creds.url.includes('?') ? '&' : '?';
    const url = `${creds.url}${sep}action=pull&key=${encodeURIComponent(creds.key)}`;
    const resp = await fetch(url, { method: 'GET' });
    const data = await resp.json();
    if (!data.ok) {
      throw new Error(data.error || 'Pull failed.');
    }
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    return data;
  }

  async function enqueueOrSend(action, payload) {
    if (!isConfigured()) return { queued: false, offline: true };
    if (!navigator.onLine) {
      const q = getQueue();
      q.push({ action, payload, createdAt: new Date().toISOString() });
      setQueue(q);
      return { queued: true, offline: true };
    }
    try {
      const res = await postRaw(action, payload);
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
      return { ok: true, res };
    } catch (err) {
      const q = getQueue();
      q.push({ action, payload, createdAt: new Date().toISOString() });
      setQueue(q);
      return { queued: true, error: err.message };
    }
  }

  async function flushQueue() {
    if (!isConfigured() || !navigator.onLine) return { flushed: 0, remaining: getQueue().length };
    const q = getQueue();
    if (q.length === 0) return { flushed: 0, remaining: 0 };

    const remaining = [];
    let flushed = 0;
    for (let i = 0; i < q.length; i++) {
      try {
        await postRaw(q[i].action, q[i].payload);
        flushed++;
      } catch {
        remaining.push(q[i]);
      }
    }
    setQueue(remaining);
    if (flushed > 0) {
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    }
    return { flushed, remaining: remaining.length };
  }

  return {
    getCreds,
    saveCreds,
    isConfigured,
    getQueue,
    getLastSync,
    pullAll,
    enqueueOrSend,
    flushQueue
  };
})();
