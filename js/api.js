const LS_STATE_KEY = 'scc_ai_state_v1';
const LS_AI_KEY = 'scc_ai_gemini_key';

export const api = {
  backendAvailable: false,
  aiConfiguredOnServer: false,

  async checkHealth() {
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      this.backendAvailable = true;
      this.aiConfiguredOnServer = Boolean(data.aiConfigured);
      return data;
    } catch {
      this.backendAvailable = false;
      this.aiConfiguredOnServer = false;
      return { ok: false, provider: 'local-only' };
    }
  },

  async loadState() {
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        this.backendAvailable = true;
        if (data && data.exists === false) {
          return null;
        }
        localStorage.setItem(LS_STATE_KEY, JSON.stringify(data));
        return data;
      }
    } catch {
      // Fallback to localStorage
    }
    const local = localStorage.getItem(LS_STATE_KEY);
    return local ? JSON.parse(local) : null;
  },

  async saveState(state) {
    const serialized = JSON.stringify(state);
    localStorage.setItem(LS_STATE_KEY, serialized);
    try {
      const res = await fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: serialized
      });
      if (res.ok) {
        this.backendAvailable = true;
        return { synced: true, target: 'server' };
      }
    } catch {
      // Offline / static mode
    }
    return { synced: true, target: 'local' };
  },

  async resetState() {
    localStorage.removeItem(LS_STATE_KEY);
    try {
      await fetch('/api/reset', { method: 'POST' });
    } catch {
      // Ignore
    }
  },

  getUserGeminiKey() {
    return localStorage.getItem(LS_AI_KEY) || '';
  },

  setUserGeminiKey(key) {
    if (key && key.trim()) {
      localStorage.setItem(LS_AI_KEY, key.trim());
    } else {
      localStorage.removeItem(LS_AI_KEY);
    }
  },

  hasLiveAIConfigured() {
    return this.aiConfiguredOnServer || Boolean(this.getUserGeminiKey());
  },

  async generateWithLiveAI(prompt) {
    const headers = { 'Content-Type': 'application/json' };
    const userKey = this.getUserGeminiKey();
    if (userKey) headers['X-Gemini-Key'] = userKey;

    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Live AI request failed');
    }
    return data;
  }
};
