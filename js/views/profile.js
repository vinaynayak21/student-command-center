import { store, CAREER_BENCHMARKS, computeReadinessScore } from '../store.js';

export function renderProfile(container, ctx) {
  const s = store.state;
  const p = s.profile;
  const readiness = computeReadinessScore(s);
  const initials = p.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="user-check"></span> 7. Professional Identity &amp; Profile</h1>
        <p class="section-subtitle">Manage your verified student profile, career goals, and exportable portfolio identity.</p>
      </div>
      <button class="btn btn-secondary" id="export-profile-btn"><span data-icon="download"></span> Export Portfolio JSON</button>
    </div>

    <div class="grid-dashboard-main">
      <form class="glass-card" id="profile-form">
        <h3 class="mb-12">Edit Student Identity</h3>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" name="name" required value="${escapeHtml(p.name)}" /></div>
          <div class="form-group"><label class="form-label">Target Career Role</label>
            <select class="form-control" name="targetRole">
              ${Object.keys(CAREER_BENCHMARKS).map((r) => `<option ${p.targetRole === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group"><label class="form-label">Professional Headline *</label><input class="form-control" name="headline" required value="${escapeHtml(p.headline)}" /></div>
        <div class="grid-3">
          <div class="form-group"><label class="form-label">University</label><input class="form-control" name="university" value="${escapeHtml(p.university)}" /></div>
          <div class="form-group"><label class="form-label">Grad Year</label><input class="form-control" name="graduationYear" value="${escapeHtml(p.graduationYear)}" /></div>
          <div class="form-group"><label class="form-label">Location</label><input class="form-control" name="location" value="${escapeHtml(p.location)}" /></div>
        </div>
        <div class="form-group"><label class="form-label">Executive Bio</label><textarea class="form-control" name="bio">${escapeHtml(p.bio)}</textarea></div>
        <div class="form-group"><label class="form-label">Career Goals</label><textarea class="form-control" name="careerGoals">${escapeHtml(p.careerGoals)}</textarea></div>
        <div class="grid-3">
          <div class="form-group"><label class="form-label">GitHub URL</label><input class="form-control" name="github" value="${escapeHtml(p.github)}" /></div>
          <div class="form-group"><label class="form-label">LinkedIn URL</label><input class="form-control" name="linkedin" value="${escapeHtml(p.linkedin)}" /></div>
          <div class="form-group"><label class="form-label">Portfolio URL</label><input class="form-control" name="portfolio" value="${escapeHtml(p.portfolio)}" /></div>
        </div>
        <button class="btn btn-primary" type="submit">Save Professional Profile</button>
      </form>

      <div class="stack-list">
        <div class="glass-card" style="border-color:rgba(96,165,250,0.34);">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
            <div class="user-avatar" style="width:56px;height:56px;font-size:20px;">${escapeHtml(initials)}</div>
            <div>
              <h3 style="font-size:20px;">${escapeHtml(p.name)}</h3>
              <div class="text-sm" style="color:var(--accent-cyan);">${escapeHtml(p.headline)}</div>
              <div class="text-sm text-muted">${escapeHtml(p.university)} · Class of ${escapeHtml(p.graduationYear)} · ${escapeHtml(p.location)}</div>
            </div>
          </div>
          <p class="text-sm" style="color:var(--text-secondary);margin-bottom:12px;">${escapeHtml(p.bio)}</p>
          <div class="glass-inset" style="padding:12px;margin-bottom:14px;">
            <div class="text-sm" style="font-weight:700;color:var(--accent-electric);margin-bottom:4px;">Career Mission</div>
            <div class="text-sm text-muted">${escapeHtml(p.careerGoals)}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <span class="badge badge-emerald">Readiness Score: ${readiness}%</span>
            <span class="badge badge-violet">${s.projects.length} Projects · ${s.achievements.length} Awards</span>
          </div>
          <div class="tags-row">
            ${s.skills.slice(0, 6).map((sk) => `<span class="badge">${escapeHtml(sk.name)} · ${sk.level}%</span>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name')).trim();
    if (!name) return;
    store.update((st) => {
      st.profile.name = name;
      st.profile.targetRole = String(fd.get('targetRole'));
      st.profile.headline = String(fd.get('headline')).trim();
      st.profile.university = String(fd.get('university')).trim();
      st.profile.graduationYear = String(fd.get('graduationYear')).trim();
      st.profile.location = String(fd.get('location')).trim();
      st.profile.bio = String(fd.get('bio')).trim();
      st.profile.careerGoals = String(fd.get('careerGoals')).trim();
      st.profile.github = String(fd.get('github')).trim();
      st.profile.linkedin = String(fd.get('linkedin')).trim();
      st.profile.portfolio = String(fd.get('portfolio')).trim();
    });
    ctx.toast('Professional identity saved', 'success');
  });

  container.querySelector('#export-profile-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(store.state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${p.name.toLowerCase().replace(/\s+/g, '-')}-command-center.json`;
    a.click();
    URL.revokeObjectURL(url);
    ctx.toast('Portfolio JSON exported', 'success');
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
