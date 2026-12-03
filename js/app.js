import { store, computeReadinessScore } from './store.js';
import { api } from './api.js';
import { hydrateIcons } from './icons.js';
import { renderDashboard } from './views/dashboard.js';
import { renderDiscover } from './views/discover.js';
import { renderLearn } from './views/learn.js';
import { renderOpportunities } from './views/opportunities.js';
import { renderRoadmap } from './views/roadmap.js';
import { renderJobs } from './views/jobs.js';
import { renderShowcase } from './views/showcase.js';
import { renderProfile } from './views/profile.js';
import { renderAIStudio } from './views/ai-studio.js';

const ROUTES = {
  dashboard: renderDashboard,
  'ai-studio': renderAIStudio,
  discover: renderDiscover,
  learn: renderLearn,
  opportunities: renderOpportunities,
  roadmap: renderRoadmap,
  jobs: renderJobs,
  showcase: renderShowcase,
  profile: renderProfile
};

let currentRoute = 'dashboard';

const viewport = document.getElementById('viewport');
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');

const ctx = {
  navigate(route) {
    if (!ROUTES[route]) route = 'dashboard';
    currentRoute = route;
    document.querySelectorAll('.nav-item').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-route') === route);
    });
    closeSidebar();
    renderCurrentView();
    viewport.focus({ preventScroll: true });
  },
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  },
  openModal(title, html, onMount) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.remove('hidden');
    hydrateIcons(modalBackdrop);
    if (onMount) onMount(modalBody);
  },
  closeModal() {
    modalBackdrop.classList.add('hidden');
    modalBody.innerHTML = '';
  },
  openSettings() {
    const currentKey = api.getUserGeminiKey();
    const serverConfigured = api.aiConfiguredOnServer;
    ctx.openModal('Platform & AI Settings', `
      <div class="glass-inset" style="padding:14px;margin-bottom:16px;">
        <div style="font-weight:700;margin-bottom:4px;">Backend Persistence</div>
        <div class="text-sm text-muted">Status: <strong style="color:var(--accent-cyan);">${store.syncStatus}</strong> ${api.backendAvailable ? '(PowerShell HTTP + data/store.json)' : '(Browser localStorage fallback)'}</div>
      </div>
      <form id="settings-ai-form">
        <div class="form-group">
          <label class="form-label">Google Gemini API Key (Optional)</label>
          <input class="form-control" type="password" id="settings-gemini-key" value="${escapeHtml(currentKey)}" placeholder="${serverConfigured ? 'Configured on server (.env)' : 'AIza...'}" />
          <div class="text-sm text-muted">Leave blank to use the transparent Local Heuristic Engine. Keys entered here are stored in your browser and sent only to your local server proxy.</div>
        </div>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button type="button" class="btn btn-ghost" id="clear-ai-key">Use Local Heuristic</button>
          <button type="submit" class="btn btn-primary">Save Settings</button>
        </div>
      </form>
    `, (el) => {
      el.querySelector('#settings-ai-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = el.querySelector('#settings-gemini-key').value;
        api.setUserGeminiKey(val);
        updateStatusPills();
        ctx.closeModal();
        ctx.toast(api.hasLiveAIConfigured() ? 'Live Gemini AI enabled' : 'Using Local Heuristic Engine', 'success');
        if (currentRoute === 'ai-studio') renderCurrentView();
      });
      el.querySelector('#clear-ai-key').addEventListener('click', () => {
        api.setUserGeminiKey('');
        updateStatusPills();
        ctx.closeModal();
        ctx.toast('Switched to Local Heuristic Engine', 'info');
        if (currentRoute === 'ai-studio') renderCurrentView();
      });
    });
  }
};

function renderCurrentView() {
  const renderer = ROUTES[currentRoute] || renderDashboard;
  renderer(viewport, ctx);
  hydrateIcons(viewport);
}

function updateChrome() {
  const s = store.state;
  const readiness = computeReadinessScore(s);
  const initials = s.profile.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  document.getElementById('sidebar-readiness-pct').textContent = `${readiness}%`;
  document.getElementById('sidebar-readiness-bar').style.width = `${readiness}%`;
  document.getElementById('sidebar-target-role').textContent = `Target: ${s.profile.targetRole}`;

  document.getElementById('topbar-avatar').textContent = initials || 'ST';
  document.getElementById('topbar-name').textContent = s.profile.name;
  document.getElementById('topbar-role').textContent = s.profile.targetRole;

  updateStatusPills();
  renderNotifications();
}

function updateStatusPills() {
  const aiPill = document.getElementById('ai-mode-pill');
  const aiLabel = document.getElementById('ai-mode-label');
  const isLive = api.hasLiveAIConfigured();
  aiPill.classList.toggle('live', isLive);
  aiLabel.textContent = isLive ? 'Live Gemini AI' : 'Heuristic AI';

  document.getElementById('sync-status-label').textContent = store.syncStatus;
}

function renderNotifications() {
  const unread = store.state.notifications.filter((n) => !n.read).length;
  const badge = document.getElementById('notif-count');
  badge.textContent = String(unread);
  badge.classList.toggle('hidden', unread === 0);

  const dropdown = document.getElementById('notif-dropdown');
  dropdown.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="font-size:13px;">Notifications</strong>
      <button class="btn btn-ghost btn-sm" id="mark-notifs-read">Mark all read</button>
    </div>
    <div class="stack-list" style="gap:8px;">
      ${store.state.notifications.map((n) => `
        <div class="glass-inset" style="padding:9px 11px;opacity:${n.read ? 0.65 : 1};">
          <div style="font-size:12.5px;">${escapeHtml(n.text)}</div>
          <div class="text-sm text-muted" style="font-size:11px;margin-top:3px;">${escapeHtml(n.time)}</div>
        </div>
      `).join('')}
    </div>
  `;

  dropdown.querySelector('#mark-notifs-read').addEventListener('click', () => {
    store.update((st) => st.notifications.forEach((n) => { n.read = true; }));
  });
}

function setupGlobalSearch() {
  const input = document.getElementById('global-search-input');
  const resultsEl = document.getElementById('global-search-results');

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      resultsEl.classList.add('hidden');
      return;
    }

    const s = store.state;
    const hits = [];
    s.skills.forEach((sk) => { if (sk.name.toLowerCase().includes(q)) hits.push({ label: sk.name, cat: 'Skill', route: 'learn' }); });
    s.courses.forEach((c) => { if (c.title.toLowerCase().includes(q)) hits.push({ label: c.title, cat: 'Course', route: 'learn' }); });
    s.opportunities.forEach((o) => { if (o.title.toLowerCase().includes(q)) hits.push({ label: o.title, cat: o.type, route: 'opportunities' }); });
    s.jobs.forEach((j) => { if (j.role.toLowerCase().includes(q) || j.company.toLowerCase().includes(q)) hits.push({ label: `${j.role} @ ${j.company}`, cat: 'Job', route: 'jobs' }); });
    s.projects.forEach((p) => { if (p.title.toLowerCase().includes(q)) hits.push({ label: p.title, cat: 'Project', route: 'showcase' }); });
    s.roadmap.forEach((r) => { if (r.title.toLowerCase().includes(q)) hits.push({ label: r.title, cat: 'Roadmap', route: 'roadmap' }); });

    resultsEl.innerHTML = hits.length
      ? hits.slice(0, 8).map((h) => `
          <button class="list-row" data-search-route="${h.route}" style="width:100%;cursor:pointer;border:none;text-align:left;margin-bottom:4px;">
            <span style="font-size:13px;">${escapeHtml(h.label)}</span>
            <span class="badge">${escapeHtml(h.cat)}</span>
          </button>
        `).join('')
      : '<div class="text-sm text-muted" style="padding:10px;">No matching items found.</div>';

    resultsEl.classList.remove('hidden');
    resultsEl.querySelectorAll('[data-search-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.navigate(btn.getAttribute('data-search-route'));
        resultsEl.classList.add('hidden');
        input.value = '';
      });
    });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) resultsEl.classList.add('hidden');
    if (!e.target.closest('.notif-wrapper')) document.getElementById('notif-dropdown').classList.add('hidden');
  });
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
}

function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c2d = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const colors = ['rgba(59,130,246,0.45)', 'rgba(139,92,246,0.42)', 'rgba(6,182,212,0.45)'];
  const pts = Array.from({ length: 42 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2 + 0.8,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  function tick() {
    c2d.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;
      c2d.beginPath();
      c2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c2d.fillStyle = p.color;
      c2d.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

async function bootstrap() {
  hydrateIcons(document);
  initParticles();
  setupGlobalSearch();

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => ctx.navigate(btn.getAttribute('data-route')));
  });

  document.getElementById('open-sidebar-btn').addEventListener('click', () => {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
  });
  document.getElementById('close-sidebar-btn').addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);

  document.getElementById('modal-close-btn').addEventListener('click', () => ctx.closeModal());
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) ctx.closeModal();
  });

  document.getElementById('notif-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('notif-dropdown').classList.toggle('hidden');
  });

  document.getElementById('topbar-user-chip').addEventListener('click', () => ctx.navigate('profile'));
  document.getElementById('ai-mode-pill').addEventListener('click', () => ctx.openSettings());
  document.getElementById('open-settings-btn').addEventListener('click', () => ctx.openSettings());

  document.getElementById('reset-demo-btn').addEventListener('click', async () => {
    await store.resetDemo();
    ctx.toast('Demo workspace reset to initial state', 'success');
  });

  store.subscribe(() => {
    updateChrome();
    renderCurrentView();
  });

  await store.init();
  updateChrome();
  renderCurrentView();
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

bootstrap();
