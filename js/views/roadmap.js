import { store } from '../store.js';
import { renderProgressRing } from '../charts.js';

export function renderRoadmap(container, ctx) {
  const s = store.state;
  const allTasks = s.roadmap.flatMap((m) => m.tasks);
  const doneCount = allTasks.filter((t) => t.done).length;
  const totalPct = allTasks.length ? Math.round((doneCount / allTasks.length) * 100) : 0;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="map"></span> 4. Personalized Career Roadmap</h1>
        <p class="section-subtitle">Structured milestones toward becoming a ${escapeHtml(s.profile.targetRole)}.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-secondary" data-nav="ai-studio"><span data-icon="sparkles"></span> AI Roadmap Generator</button>
        <button class="btn btn-primary" id="add-milestone-btn"><span data-icon="plus"></span> Add Milestone</button>
      </div>
    </div>

    <div class="glass-card mb-18" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
      <div style="display:flex;align-items:center;gap:18px;">
        ${renderProgressRing(totalPct, 82)}
        <div>
          <h3>Overall Roadmap Completion</h3>
          <p class="text-sm text-muted" style="margin:4px 0 0;">${doneCount} of ${allTasks.length} milestone tasks completed across ${s.roadmap.length} phases.</p>
        </div>
      </div>
      <span class="badge badge-cyan">Target: ${escapeHtml(s.profile.targetRole)}</span>
    </div>

    <div class="stack-list">
      ${s.roadmap.map((phase) => {
        const pDone = phase.tasks.filter((t) => t.done).length;
        const pPct = phase.tasks.length ? Math.round((pDone / phase.tasks.length) * 100) : 0;
        return `
          <div class="glass-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <div>
                <span class="badge ${phase.status === 'completed' ? 'badge-emerald' : phase.status === 'in_progress' ? 'badge-cyan' : 'badge-violet'}">${escapeHtml(phase.phase)} · ${escapeHtml(phase.eta)}</span>
                <h3 style="margin-top:8px;">${escapeHtml(phase.title)}</h3>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="mono" style="font-weight:700;color:var(--accent-cyan);">${pPct}%</span>
                <button class="btn btn-ghost btn-sm" data-add-task="${phase.id}"><span data-icon="plus"></span> Task</button>
                <button class="btn btn-ghost btn-sm" data-del-phase="${phase.id}" title="Delete milestone"><span data-icon="trash"></span></button>
              </div>
            </div>
            <div class="progress-track mb-12"><div class="progress-fill" style="width:${pPct}%"></div></div>
            <div class="stack-list" style="gap:8px;">
              ${phase.tasks.map((t) => `
                <label class="list-row" style="cursor:pointer;">
                  <span style="display:flex;align-items:center;gap:10px;font-size:13.5px;${t.done ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">
                    <input type="checkbox" data-rm-task="${phase.id}:${t.id}" ${t.done ? 'checked' : ''} />
                    ${escapeHtml(t.text)}
                  </span>
                  <span class="badge ${t.done ? 'badge-emerald' : ''}">${t.done ? 'Done' : 'Pending'}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.navigate(btn.getAttribute('data-nav')));
  });

  container.querySelectorAll('[data-rm-task]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const [pid, tid] = chk.getAttribute('data-rm-task').split(':');
      store.update((st) => {
        const phase = st.roadmap.find((p) => p.id === pid);
        if (!phase) return;
        const task = phase.tasks.find((t) => t.id === tid);
        if (task) task.done = chk.checked;
        const allDone = phase.tasks.length && phase.tasks.every((t) => t.done);
        const anyDone = phase.tasks.some((t) => t.done);
        phase.status = allDone ? 'completed' : anyDone ? 'in_progress' : 'upcoming';
      });
      ctx.toast('Milestone progress updated', 'success');
    });
  });

  container.querySelectorAll('[data-del-phase]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-del-phase');
      store.update((st) => {
        st.roadmap = st.roadmap.filter((p) => p.id !== pid);
      });
      ctx.toast('Milestone removed', 'success');
    });
  });

  container.querySelectorAll('[data-add-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-add-task');
      ctx.openModal('Add Milestone Task', `
        <form id="new-rm-task-form">
          <div class="form-group"><label class="form-label">Task Description *</label><input class="form-control" name="text" required placeholder="e.g., Deploy RAG API to Cloud Run" /></div>
          <button class="btn btn-primary" type="submit">Add Task</button>
        </form>
      `, (modalEl) => {
        modalEl.querySelector('#new-rm-task-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const text = String(new FormData(e.target).get('text')).trim();
          if (!text) return;
          store.update((st) => {
            const phase = st.roadmap.find((p) => p.id === pid);
            if (phase) phase.tasks.push({ id: 't-' + Date.now(), text, done: false });
          });
          ctx.closeModal();
          ctx.toast('Task added to milestone', 'success');
        });
      });
    });
  });

  container.querySelector('#add-milestone-btn').addEventListener('click', () => {
    ctx.openModal('Add Career Milestone', `
      <form id="new-phase-form">
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Phase Label *</label><input class="form-control" name="phase" required value="Phase ${s.roadmap.length + 1}" /></div>
          <div class="form-group"><label class="form-label">Target Timeline</label><input class="form-control" name="eta" required value="Q2 2027" /></div>
        </div>
        <div class="form-group"><label class="form-label">Milestone Title *</label><input class="form-control" name="title" required placeholder="e.g., Open Source & Production Mastery" /></div>
        <div class="form-group"><label class="form-label">Initial Task *</label><input class="form-control" name="task" required placeholder="e.g., Contribute 3 PRs to an AI repo" /></div>
        <button class="btn btn-primary" type="submit">Create Milestone</button>
      </form>
    `, (modalEl) => {
      modalEl.querySelector('#new-phase-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        store.update((st) => {
          st.roadmap.push({
            id: 'rm-' + Date.now(),
            phase: String(fd.get('phase')).trim(),
            title: String(fd.get('title')).trim(),
            eta: String(fd.get('eta')).trim(),
            status: 'upcoming',
            tasks: [{ id: 't-' + Date.now(), text: String(fd.get('task')).trim(), done: false }]
          });
        });
        ctx.closeModal();
        ctx.toast('New roadmap milestone created', 'success');
      });
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
