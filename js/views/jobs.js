import { store, computeSkillMatch } from '../store.js';

let jobSearch = '';
let modeFilter = 'All';
let statusFilter = 'All';

export function renderJobs(container, ctx) {
  const s = store.state;
  const modes = ['All', 'Remote', 'Hybrid'];
  const statuses = ['All', 'saved', 'applied', 'interviewing'];

  const list = s.jobs.map((j) => ({
    ...j,
    match: computeSkillMatch(s.skills, j.requiredSkills)
  })).filter((j) => {
    const q = jobSearch.trim().toLowerCase();
    const matchQ = !q || j.role.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.requiredSkills.some((sk) => sk.toLowerCase().includes(q));
    const matchMode = modeFilter === 'All' || j.mode === modeFilter;
    const matchStatus = statusFilter === 'All' || j.status === statusFilter;
    return matchQ && matchMode && matchStatus;
  }).sort((a, b) => b.match - a.match);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="briefcase"></span> 5. Internships &amp; Jobs</h1>
        <p class="section-subtitle">Curated roles ranked by live skill-match % with an integrated application pipeline.</p>
      </div>
      <button class="btn btn-primary" id="add-job-btn"><span data-icon="plus"></span> Track New Role</button>
    </div>

    <div class="grid-4 mb-18">
      <div class="glass-card kpi-card"><div class="kpi-top"><span>Total Roles</span></div><div class="kpi-value">${s.jobs.length}</div></div>
      <div class="glass-card kpi-card"><div class="kpi-top"><span>Saved</span></div><div class="kpi-value">${s.jobs.filter((j) => j.status === 'saved').length}</div></div>
      <div class="glass-card kpi-card"><div class="kpi-top"><span>Applied</span></div><div class="kpi-value">${s.jobs.filter((j) => j.status === 'applied').length}</div></div>
      <div class="glass-card kpi-card"><div class="kpi-top"><span>Interviewing</span></div><div class="kpi-value" style="color:var(--accent-emerald);">${s.jobs.filter((j) => j.status === 'interviewing').length}</div></div>
    </div>

    <div class="filter-bar">
      <input type="search" class="form-control" id="job-search" placeholder="Search role, company, skill..." value="${escapeHtml(jobSearch)}" style="max-width:260px;" />
      <div class="filter-tabs">
        ${modes.map((m) => `<button class="tab-btn ${modeFilter === m ? 'active' : ''}" data-job-mode="${m}">${m}</button>`).join('')}
      </div>
      <div class="filter-tabs">
        ${statuses.map((st) => `<button class="tab-btn ${statusFilter === st ? 'active' : ''}" data-job-status="${st}">${st === 'All' ? 'All Pipeline' : st.charAt(0).toUpperCase() + st.slice(1)}</button>`).join('')}
      </div>
    </div>

    <div class="grid-2">
      ${list.length ? list.map((j) => `
        <div class="glass-card interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="badge ${j.match >= 80 ? 'badge-emerald' : 'badge-cyan'}">${j.match}% Skill Match</span>
              <span class="badge badge-violet">${escapeHtml(j.type)} · ${escapeHtml(j.mode)}</span>
            </div>
            <h3 style="font-size:18px;">${escapeHtml(j.role)}</h3>
            <div class="text-sm text-muted" style="margin:4px 0 10px;">${escapeHtml(j.company)} · ${escapeHtml(j.location)} · <strong style="color:var(--text-primary);">${escapeHtml(j.stipend)}</strong></div>
            <div class="tags-row">
              ${j.requiredSkills.map((sk) => `<span class="badge">${escapeHtml(sk)}</span>`).join('')}
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="mono text-sm text-muted">Apply by ${escapeHtml(j.deadline)}</span>
            <select class="form-control" data-job-pipe="${j.id}" style="width:auto;padding:6px 10px;font-size:12.5px;">
              <option value="none" ${j.status === 'none' ? 'selected' : ''}>Not Tracked</option>
              <option value="saved" ${j.status === 'saved' ? 'selected' : ''}>Saved</option>
              <option value="applied" ${j.status === 'applied' ? 'selected' : ''}>Applied</option>
              <option value="interviewing" ${j.status === 'interviewing' ? 'selected' : ''}>Interviewing</option>
            </select>
          </div>
        </div>
      `).join('') : '<div class="glass-card text-muted">No roles match your filters.</div>'}
    </div>
  `;

  container.querySelector('#job-search').addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    jobSearch = e.target.value;
    renderJobs(container, ctx);
    const inp = container.querySelector('#job-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(pos, pos);
    }
  });

  container.querySelectorAll('[data-job-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modeFilter = btn.getAttribute('data-job-mode');
      renderJobs(container, ctx);
    });
  });

  container.querySelectorAll('[data-job-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.getAttribute('data-job-status');
      renderJobs(container, ctx);
    });
  });

  container.querySelectorAll('[data-job-pipe]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const id = sel.getAttribute('data-job-pipe');
      store.update((st) => {
        const job = st.jobs.find((x) => x.id === id);
        if (job) job.status = sel.value;
      });
      ctx.toast(`Pipeline status updated to "${sel.value}"`, 'success');
    });
  });

  container.querySelector('#add-job-btn').addEventListener('click', () => {
    ctx.openModal('Track Internship or Job', `
      <form id="new-job-form">
        <div class="form-group"><label class="form-label">Role Title *</label><input class="form-control" name="role" required placeholder="e.g., Applied AI Intern" /></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Company *</label><input class="form-control" name="company" required placeholder="e.g., Anthropic" /></div>
          <div class="form-group"><label class="form-label">Location</label><input class="form-control" name="location" value="Remote" /></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Type</label><select class="form-control" name="type"><option>Internship</option><option>Full-Time</option></select></div>
          <div class="form-group"><label class="form-label">Mode</label><select class="form-control" name="mode"><option>Remote</option><option>Hybrid</option><option>On-site</option></select></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Stipend / Salary</label><input class="form-control" name="stipend" value="$5,500 / mo" /></div>
          <div class="form-group"><label class="form-label">Deadline</label><input class="form-control" type="date" name="deadline" value="2027-02-01" /></div>
        </div>
        <div class="form-group"><label class="form-label">Required Skills (comma separated)</label><input class="form-control" name="skills" value="Python, Machine Learning" /></div>
        <button class="btn btn-primary" type="submit">Add to Board</button>
      </form>
    `, (modalEl) => {
      modalEl.querySelector('#new-job-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        store.update((st) => {
          st.jobs.unshift({
            id: 'jb-' + Date.now(),
            role: String(fd.get('role')).trim(),
            company: String(fd.get('company')).trim(),
            location: String(fd.get('location')).trim(),
            type: String(fd.get('type')),
            mode: String(fd.get('mode')),
            stipend: String(fd.get('stipend')).trim(),
            deadline: String(fd.get('deadline')),
            requiredSkills: String(fd.get('skills')).split(',').map((x) => x.trim()).filter(Boolean),
            status: 'saved'
          });
        });
        ctx.closeModal();
        ctx.toast('Role added to your job board', 'success');
      });
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
