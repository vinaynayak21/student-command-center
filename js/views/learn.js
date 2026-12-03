import { store } from '../store.js';

let activeCat = 'All';
let searchTerm = '';

export function renderLearn(container, ctx) {
  const s = store.state;
  const categories = ['All', ...new Set(s.courses.map((c) => c.category))];

  const filteredCourses = s.courses.filter((c) => {
    const matchCat = activeCat === 'All' || c.category === activeCat;
    const q = searchTerm.trim().toLowerCase();
    const matchQ = !q || c.title.toLowerCase().includes(q) || c.provider.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="book-open"></span> 2. Learn &amp; Upskill</h1>
        <p class="section-subtitle">Track skill mastery, complete curated learning paths, and close gaps for ${escapeHtml(s.profile.targetRole)}.</p>
      </div>
      <button class="btn btn-primary" id="add-skill-btn"><span data-icon="plus"></span> Add Skill</button>
    </div>

    <!-- Skill Matrix -->
    <div class="glass-card mb-18">
      <div class="section-header" style="margin-bottom:14px;">
        <h3>Interactive Skill Tracker</h3>
        <span class="text-sm text-muted">Adjust proficiency as you practice and build</span>
      </div>
      <div class="grid-3">
        ${s.skills.map((sk) => `
          <div class="glass-inset" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong>${escapeHtml(sk.name)}</strong>
              <span class="badge">${escapeHtml(sk.category)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
              <span>Current: <strong class="mono" style="color:var(--accent-cyan);">${sk.level}%</strong></span>
              <span>Target: <strong class="mono">${sk.target}%</strong></span>
            </div>
            <div class="progress-track mb-12"><div class="progress-fill" style="width:${sk.level}%"></div></div>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="range" min="0" max="100" value="${sk.level}" data-skill-range="${sk.id}" style="flex:1;accent-color:#3b82f6;" />
              <button class="btn btn-ghost btn-sm" data-del-skill="${sk.id}" title="Remove skill"><span data-icon="trash"></span></button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Courses & Learning Paths -->
    <div class="filter-bar">
      <input type="search" class="form-control" id="course-search" placeholder="Filter courses or providers..." value="${escapeHtml(searchTerm)}" style="max-width:280px;" />
      <div class="filter-tabs">
        ${categories.map((cat) => `<button class="tab-btn ${activeCat === cat ? 'active' : ''}" data-course-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join('')}
      </div>
    </div>

    <div class="grid-2">
      ${filteredCourses.map((c) => {
        const done = c.modules.filter((m) => m.done).length;
        const pct = c.modules.length ? Math.round((done / c.modules.length) * 100) : 0;
        return `
          <div class="glass-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
              <div>
                <span class="badge badge-violet">${escapeHtml(c.category)}</span>
                <h3 style="margin-top:8px;">${escapeHtml(c.title)}</h3>
                <div class="text-sm text-muted">${escapeHtml(c.provider)} · ${escapeHtml(c.duration)}</div>
              </div>
              <span class="badge ${pct === 100 ? 'badge-emerald' : 'badge-cyan'} mono">${pct}%</span>
            </div>
            <div class="progress-track mb-12"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="stack-list" style="gap:8px;">
              ${c.modules.map((m, idx) => `
                <label class="list-row" style="padding:8px 12px;cursor:pointer;">
                  <span style="display:flex;align-items:center;gap:8px;font-size:13px;${m.done ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">
                    <input type="checkbox" data-course-mod="${c.id}:${idx}" ${m.done ? 'checked' : ''} />
                    ${escapeHtml(m.title)}
                  </span>
                  <span class="text-sm text-muted">${m.done ? 'Done' : 'Pending'}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  container.querySelector('#course-search').addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    searchTerm = e.target.value;
    renderLearn(container, ctx);
    const inp = container.querySelector('#course-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(pos, pos);
    }
  });

  container.querySelectorAll('[data-course-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.getAttribute('data-course-cat');
      renderLearn(container, ctx);
    });
  });

  container.querySelectorAll('[data-skill-range]').forEach((rng) => {
    rng.addEventListener('change', () => {
      const id = rng.getAttribute('data-skill-range');
      const val = Number(rng.value);
      store.update((st) => {
        const sk = st.skills.find((x) => x.id === id);
        if (sk) sk.level = val;
      });
      ctx.toast('Skill proficiency updated', 'success');
    });
  });

  container.querySelectorAll('[data-del-skill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-skill');
      store.update((st) => {
        st.skills = st.skills.filter((x) => x.id !== id);
      });
      ctx.toast('Skill removed', 'success');
    });
  });

  container.querySelectorAll('[data-course-mod]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const [cid, idxStr] = chk.getAttribute('data-course-mod').split(':');
      store.update((st) => {
        const course = st.courses.find((c) => c.id === cid);
        if (course && course.modules[Number(idxStr)]) {
          course.modules[Number(idxStr)].done = chk.checked;
        }
      });
      ctx.toast('Course progress saved', 'success');
    });
  });

  container.querySelector('#add-skill-btn').addEventListener('click', () => {
    ctx.openModal('Add New Skill', `
      <form id="new-skill-form">
        <div class="form-group">
          <label class="form-label">Skill Name *</label>
          <input class="form-control" name="name" required placeholder="e.g., PyTorch, GraphQL, Rust" />
        </div>
        <div class="form-group">
          <label class="form-label">Category</label>
          <select class="form-control" name="category">
            <option>AI/ML</option><option>Frontend</option><option>Backend</option><option>CS Core</option><option>Infrastructure</option>
          </select>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Current Level (0-100)</label>
            <input class="form-control" type="number" name="level" min="0" max="100" value="45" required />
          </div>
          <div class="form-group">
            <label class="form-label">Target Level (0-100)</label>
            <input class="form-control" type="number" name="target" min="10" max="100" value="85" required />
          </div>
        </div>
        <button class="btn btn-primary" type="submit">Save Skill</button>
      </form>
    `, (modalEl) => {
      modalEl.querySelector('#new-skill-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const name = String(fd.get('name')).trim();
        if (!name) return;
        store.update((st) => {
          st.skills.push({
            id: 'sk-' + Date.now(),
            name,
            category: String(fd.get('category')),
            level: Math.min(100, Math.max(0, Number(fd.get('level')))),
            target: Math.min(100, Math.max(10, Number(fd.get('target')))),
            verified: false
          });
        });
        ctx.closeModal();
        ctx.toast(`Added skill "${name}"`, 'success');
      });
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
