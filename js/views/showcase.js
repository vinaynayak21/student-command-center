import { store } from '../store.js';

export function renderShowcase(container, ctx) {
  const s = store.state;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="layers"></span> 6. Build &amp; Showcase</h1>
        <p class="section-subtitle">Present your engineering builds, measurable impact, certificates, and awards.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-secondary" id="add-ach-btn"><span data-icon="award"></span> Add Certificate / Award</button>
        <button class="btn btn-primary" id="add-proj-btn"><span data-icon="plus"></span> Add Project</button>
      </div>
    </div>

    <h3 class="mb-12">Featured Projects (${s.projects.length})</h3>
    <div class="grid-2 mb-18">
      ${s.projects.map((p) => `
        <div class="glass-card interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="badge badge-cyan">${p.featured ? 'Featured Build' : 'Project'}</span>
              <span class="mono text-sm text-muted">${escapeHtml(p.createdAt)}</span>
            </div>
            <h3 style="font-size:19px;margin-bottom:6px;">${escapeHtml(p.title)}</h3>
            <p class="text-sm text-muted" style="margin:0 0 10px;">${escapeHtml(p.summary)}</p>
            <div class="glass-inset" style="padding:9px 12px;font-size:12.5px;color:var(--accent-emerald);margin-bottom:10px;">
              Impact: ${escapeHtml(p.impact)}
            </div>
            <div class="tags-row">
              ${p.stack.map((st) => `<span class="badge badge-violet">${escapeHtml(st)}</span>`).join('')}
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;gap:8px;">
              ${p.githubUrl ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener">GitHub</a>` : ''}
              ${p.liveUrl ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener">Live Demo</a>` : ''}
            </div>
            <button class="btn btn-danger btn-sm" data-del-proj="${p.id}" title="Delete project"><span data-icon="trash"></span></button>
          </div>
        </div>
      `).join('')}
    </div>

    <h3 class="mb-12">Certificates &amp; Achievements (${s.achievements.length})</h3>
    <div class="grid-3">
      ${s.achievements.map((a) => `
        <div class="glass-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="badge badge-amber">${escapeHtml(a.type)}</span>
            <button class="btn btn-ghost btn-sm" data-del-ach="${a.id}" title="Remove"><span data-icon="trash"></span></button>
          </div>
          <h4 style="font-size:16px;margin-bottom:4px;">${escapeHtml(a.title)}</h4>
          <div class="text-sm text-muted">${escapeHtml(a.issuer)} · ${escapeHtml(a.date)}</div>
          <div class="mono text-sm" style="margin-top:8px;color:var(--accent-cyan);">ID: ${escapeHtml(a.credentialId)}</div>
        </div>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('[data-del-proj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-proj');
      store.update((st) => { st.projects = st.projects.filter((p) => p.id !== id); });
      ctx.toast('Project removed', 'success');
    });
  });

  container.querySelectorAll('[data-del-ach]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-ach');
      store.update((st) => { st.achievements = st.achievements.filter((a) => a.id !== id); });
      ctx.toast('Achievement removed', 'success');
    });
  });

  container.querySelector('#add-proj-btn').addEventListener('click', () => {
    ctx.openModal('Add Portfolio Project', `
      <form id="new-proj-form">
        <div class="form-group"><label class="form-label">Project Title *</label><input class="form-control" name="title" required placeholder="e.g., CodePulse AI Reviewer" /></div>
        <div class="form-group"><label class="form-label">Summary *</label><textarea class="form-control" name="summary" required placeholder="What problem does it solve and how?"></textarea></div>
        <div class="form-group"><label class="form-label">Measurable Impact *</label><input class="form-control" name="impact" required placeholder="e.g., Reduced PR review latency by 42% across 15 teams" /></div>
        <div class="form-group"><label class="form-label">Tech Stack (comma separated)</label><input class="form-control" name="stack" required value="Python, TypeScript, React" /></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">GitHub URL</label><input class="form-control" name="githubUrl" placeholder="https://github.com/..." /></div>
          <div class="form-group"><label class="form-label">Live Demo URL</label><input class="form-control" name="liveUrl" placeholder="https://..." /></div>
        </div>
        <button class="btn btn-primary" type="submit">Publish Project</button>
      </form>
    `, (modalEl) => {
      modalEl.querySelector('#new-proj-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        store.update((st) => {
          st.projects.unshift({
            id: 'pr-' + Date.now(),
            title: String(fd.get('title')).trim(),
            summary: String(fd.get('summary')).trim(),
            impact: String(fd.get('impact')).trim(),
            stack: String(fd.get('stack')).split(',').map((x) => x.trim()).filter(Boolean),
            githubUrl: String(fd.get('githubUrl')).trim(),
            liveUrl: String(fd.get('liveUrl')).trim(),
            featured: true,
            createdAt: new Date().toISOString().slice(0, 10)
          });
        });
        ctx.closeModal();
        ctx.toast('Project published to Showcase', 'success');
      });
    });
  });

  container.querySelector('#add-ach-btn').addEventListener('click', () => {
    ctx.openModal('Add Certificate or Award', `
      <form id="new-ach-form">
        <div class="form-group"><label class="form-label">Title *</label><input class="form-control" name="title" required placeholder="e.g., AWS Certified Cloud Practitioner" /></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Issuer *</label><input class="form-control" name="issuer" required placeholder="e.g., Amazon Web Services" /></div>
          <div class="form-group"><label class="form-label">Type</label><select class="form-control" name="type"><option>Certificate</option><option>Award</option><option>Milestone</option></select></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Date</label><input class="form-control" name="date" value="2026-12" /></div>
          <div class="form-group"><label class="form-label">Credential ID</label><input class="form-control" name="credentialId" value="CERT-2026" /></div>
        </div>
        <button class="btn btn-primary" type="submit">Save Achievement</button>
      </form>
    `, (modalEl) => {
      modalEl.querySelector('#new-ach-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        store.update((st) => {
          st.achievements.unshift({
            id: 'ac-' + Date.now(),
            title: String(fd.get('title')).trim(),
            issuer: String(fd.get('issuer')).trim(),
            type: String(fd.get('type')),
            date: String(fd.get('date')).trim(),
            credentialId: String(fd.get('credentialId')).trim()
          });
        });
        ctx.closeModal();
        ctx.toast('Achievement added', 'success');
      });
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
