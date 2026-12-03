import { store } from '../store.js';

let typeFilter = 'All';
let onlyBookmarked = false;
let searchQ = '';

export function renderOpportunities(container, ctx) {
  const s = store.state;
  const types = ['All', 'Hackathon', 'Competition', 'Fellowship', 'Conference'];

  const list = s.opportunities.filter((op) => {
    const matchType = typeFilter === 'All' || op.type === typeFilter;
    const matchBm = !onlyBookmarked || op.bookmarked;
    const q = searchQ.trim().toLowerCase();
    const matchQ = !q || op.title.toLowerCase().includes(q) || op.organizer.toLowerCase().includes(q) || op.tags.some((t) => t.toLowerCase().includes(q));
    return matchType && matchBm && matchQ;
  });

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="trophy"></span> 3. Opportunities — Hackathons &amp; Events</h1>
        <p class="section-subtitle">Discover high-impact hackathons, fellowships, and competitions with deadline tracking.</p>
      </div>
      <button class="btn btn-primary" id="add-opp-btn"><span data-icon="plus"></span> Add Opportunity</button>
    </div>

    <div class="filter-bar">
      <input type="search" class="form-control" id="opp-search" placeholder="Search hackathons, organizers, tags..." value="${escapeHtml(searchQ)}" style="max-width:290px;" />
      <div class="filter-tabs">
        ${types.map((t) => `<button class="tab-btn ${typeFilter === t ? 'active' : ''}" data-opp-type="${t}">${t}</button>`).join('')}
      </div>
      <button class="tab-btn ${onlyBookmarked ? 'active' : ''}" id="opp-bm-toggle">Bookmarked Only</button>
    </div>

    <div class="grid-2">
      ${list.length ? list.map((op) => `
        <div class="glass-card interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="badge badge-violet">${escapeHtml(op.type)} · ${escapeHtml(op.mode)}</span>
              <span class="mono text-sm" style="color:var(--accent-amber);">Due ${escapeHtml(op.deadline)}</span>
            </div>
            <h3 style="font-size:18px;margin-bottom:4px;">${escapeHtml(op.title)}</h3>
            <div class="text-sm text-muted mb-12">${escapeHtml(op.organizer)} · Prize: <strong style="color:var(--accent-emerald);">${escapeHtml(op.prize)}</strong></div>
            <div class="tags-row">
              ${op.tags.map((t) => `<span class="badge">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn ${op.registered ? 'btn-secondary' : 'btn-primary'} btn-sm" data-opp-reg="${op.id}">
              ${op.registered ? '✓ Registered' : 'Mark Registered'}
            </button>
            <button class="btn ${op.bookmarked ? 'btn-secondary' : 'btn-ghost'} btn-sm" data-opp-bm="${op.id}">
              <span data-icon="bookmark"></span> ${op.bookmarked ? 'Saved' : 'Bookmark'}
            </button>
          </div>
        </div>
      `).join('') : '<div class="glass-card text-muted">No opportunities match your current filter.</div>'}
    </div>
  `;

  container.querySelector('#opp-search').addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    searchQ = e.target.value;
    renderOpportunities(container, ctx);
    const inp = container.querySelector('#opp-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(pos, pos);
    }
  });

  container.querySelectorAll('[data-opp-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      typeFilter = btn.getAttribute('data-opp-type');
      renderOpportunities(container, ctx);
    });
  });

  container.querySelector('#opp-bm-toggle').addEventListener('click', () => {
    onlyBookmarked = !onlyBookmarked;
    renderOpportunities(container, ctx);
  });

  container.querySelectorAll('[data-opp-reg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-opp-reg');
      store.update((st) => {
        const op = st.opportunities.find((o) => o.id === id);
        if (op) op.registered = !op.registered;
      });
      ctx.toast('Registration status updated', 'success');
    });
  });

  container.querySelectorAll('[data-opp-bm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-opp-bm');
      store.update((st) => {
        const op = st.opportunities.find((o) => o.id === id);
        if (op) op.bookmarked = !op.bookmarked;
      });
    });
  });

  container.querySelector('#add-opp-btn').addEventListener('click', () => {
    ctx.openModal('Add Opportunity', `
      <form id="new-opp-form">
        <div class="form-group"><label class="form-label">Title *</label><input class="form-control" name="title" required placeholder="e.g., ETHGlobal Hackathon" /></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Organizer *</label><input class="form-control" name="organizer" required placeholder="e.g., ETHGlobal" /></div>
          <div class="form-group"><label class="form-label">Type</label><select class="form-control" name="type"><option>Hackathon</option><option>Competition</option><option>Fellowship</option><option>Conference</option></select></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Deadline</label><input class="form-control" type="date" name="deadline" value="2027-01-30" required /></div>
          <div class="form-group"><label class="form-label">Prize / Stipend</label><input class="form-control" name="prize" placeholder="$10,000" required /></div>
        </div>
        <div class="form-group"><label class="form-label">Tags (comma separated)</label><input class="form-control" name="tags" placeholder="AI, Web3, Cloud" /></div>
        <button class="btn btn-primary" type="submit">Add Opportunity</button>
      </form>
    `, (modalEl) => {
      modalEl.querySelector('#new-opp-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        store.update((st) => {
          st.opportunities.unshift({
            id: 'op-' + Date.now(),
            title: String(fd.get('title')).trim(),
            organizer: String(fd.get('organizer')).trim(),
            type: String(fd.get('type')),
            deadline: String(fd.get('deadline')),
            prize: String(fd.get('prize')).trim(),
            mode: 'Online',
            tags: String(fd.get('tags')).split(',').map((x) => x.trim()).filter(Boolean),
            bookmarked: true,
            registered: false
          });
        });
        ctx.closeModal();
        ctx.toast('Opportunity added', 'success');
      });
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
