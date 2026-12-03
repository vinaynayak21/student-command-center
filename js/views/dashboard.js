import { store, computeReadinessScore } from '../store.js';
import { renderSkillRadar, renderVelocityChart, renderProgressRing } from '../charts.js';
import { aiEngine } from '../ai-engine.js';

export function renderDashboard(container, ctx) {
  const s = store.state;
  const readiness = computeReadinessScore(s);
  const allTasks = s.roadmap.flatMap((m) => m.tasks);
  const doneTasks = allTasks.filter((t) => t.done).length;
  const roadmapPct = allTasks.length ? Math.round((doneTasks / allTasks.length) * 100) : 0;
  const skillsOnTrack = s.skills.filter((sk) => sk.level >= sk.target - 10).length;
  const bookmarkedOpps = s.opportunities.filter((o) => o.bookmarked || o.registered);

  // Compute smart next actions
  const lowestSkill = [...s.skills].sort((a, b) => (a.target - a.level) - (b.target - b.level)).reverse()[0];
  const nextTask = allTasks.find((t) => !t.done);
  const nextOpp = s.opportunities.find((o) => !o.registered);

  container.innerHTML = `
    <section class="hero-banner">
      <div>
        <div class="hero-kicker"><span data-icon="sparkles"></span> Command Center · ${escapeHtml(s.profile.targetRole)} Track</div>
        <h1 class="hero-title">Welcome back, ${escapeHtml(s.profile.name)}</h1>
        <p class="hero-desc">${escapeHtml(s.profile.headline)} · ${escapeHtml(s.profile.university)} (Class of ${escapeHtml(s.profile.graduationYear)})</p>
      </div>
      <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
        <div style="text-align:center;">
          ${renderProgressRing(readiness, 88)}
          <div class="text-sm text-muted" style="margin-top:4px;">Readiness</div>
        </div>
        <div class="hero-actions">
          <button class="btn btn-primary" data-nav="ai-studio"><span data-icon="sparkles"></span> Open AI Studio</button>
          <button class="btn btn-secondary" data-nav="roadmap"><span data-icon="map"></span> View Roadmap</button>
        </div>
      </div>
    </section>

    <section class="grid-4 mb-18">
      <div class="glass-card interactive kpi-card">
        <div class="kpi-top"><span>Career Readiness</span><div class="kpi-icon"><span data-icon="target"></span></div></div>
        <div class="kpi-value">${readiness}%</div>
        <div class="kpi-meta">Target: ${escapeHtml(s.profile.targetRole)}</div>
      </div>
      <div class="glass-card interactive kpi-card">
        <div class="kpi-top"><span>Skills Near Target</span><div class="kpi-icon"><span data-icon="zap"></span></div></div>
        <div class="kpi-value">${skillsOnTrack}/${s.skills.length}</div>
        <div class="kpi-meta">${s.skills.length} tracked competencies</div>
      </div>
      <div class="glass-card interactive kpi-card">
        <div class="kpi-top"><span>Roadmap Progress</span><div class="kpi-icon"><span data-icon="map"></span></div></div>
        <div class="kpi-value">${roadmapPct}%</div>
        <div class="kpi-meta">${doneTasks} of ${allTasks.length} milestones done</div>
      </div>
      <div class="glass-card interactive kpi-card">
        <div class="kpi-top"><span>Projects &amp; Awards</span><div class="kpi-icon"><span data-icon="layers"></span></div></div>
        <div class="kpi-value">${s.projects.length} / ${s.achievements.length}</div>
        <div class="kpi-meta">${s.jobs.filter((j) => j.status !== 'none').length} active job pipelines</div>
      </div>
    </section>

    <div class="grid-dashboard-main">
      <div class="stack-list">
        <!-- Skill Development Tracker -->
        <div class="glass-card">
          <div class="section-header" style="margin-bottom:12px;">
            <div>
              <h3>Skill Development Tracker</h3>
              <div class="section-subtitle">Current proficiency vs. ${escapeHtml(s.profile.targetRole)} benchmark</div>
            </div>
            <button class="btn btn-ghost btn-sm" data-nav="learn">Manage Skills</button>
          </div>
          <div class="grid-2" style="align-items:center;">
            <div>${renderSkillRadar(s.skills)}</div>
            <div class="stack-list">
              ${s.skills.slice(0, 5).map((sk) => `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;">
                    <span>${escapeHtml(sk.name)}</span>
                    <span class="mono text-muted">${sk.level}% / ${sk.target}%</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${sk.level}%"></div></div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Career Roadmap Progress -->
        <div class="glass-card">
          <div class="section-header" style="margin-bottom:12px;">
            <div>
              <h3>Career Roadmap Progress</h3>
              <div class="section-subtitle">Toggle tasks directly to update readiness</div>
            </div>
            <button class="btn btn-ghost btn-sm" data-nav="roadmap">Full Roadmap</button>
          </div>
          <div class="stack-list">
            ${s.roadmap.map((phase) => {
              const pDone = phase.tasks.filter((t) => t.done).length;
              const pPct = phase.tasks.length ? Math.round((pDone / phase.tasks.length) * 100) : 0;
              return `
                <div class="glass-inset" style="padding:12px 14px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                    <strong>${escapeHtml(phase.phase)}: ${escapeHtml(phase.title)}</strong>
                    <span class="badge ${phase.status === 'completed' ? 'badge-emerald' : phase.status === 'in_progress' ? 'badge-cyan' : ''}">${pPct}%</span>
                  </div>
                  <div class="progress-track mb-12"><div class="progress-fill" style="width:${pPct}%"></div></div>
                  <div style="display:flex;flex-direction:column;gap:6px;">
                    ${phase.tasks.map((t) => `
                      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;color:${t.done ? 'var(--text-muted)' : 'var(--text-primary)'};">
                        <input type="checkbox" data-dash-task="${phase.id}:${t.id}" ${t.done ? 'checked' : ''} />
                        <span style="${t.done ? 'text-decoration:line-through;' : ''}">${escapeHtml(t.text)}</span>
                      </label>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Recent Projects & Achievements -->
        <div class="grid-2">
          <div class="glass-card">
            <div class="section-header" style="margin-bottom:12px;">
              <h3>Recent Projects</h3>
              <button class="btn btn-ghost btn-sm" data-nav="showcase">Showcase</button>
            </div>
            <div class="stack-list">
              ${s.projects.slice(0, 2).map((p) => `
                <div class="glass-inset" style="padding:12px;">
                  <div style="font-weight:600;font-size:14px;">${escapeHtml(p.title)}</div>
                  <div class="text-sm text-muted" style="margin:4px 0 8px;">${escapeHtml(p.impact)}</div>
                  <div class="tags-row">${p.stack.slice(0, 3).map((st) => `<span class="badge badge-violet">${escapeHtml(st)}</span>`).join('')}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="glass-card">
            <div class="section-header" style="margin-bottom:12px;">
              <h3>Achievements</h3>
              <button class="btn btn-ghost btn-sm" data-nav="showcase">All</button>
            </div>
            <div class="stack-list">
              ${s.achievements.slice(0, 3).map((a) => `
                <div class="list-row" style="padding:10px 12px;">
                  <div>
                    <div style="font-weight:600;font-size:13px;">${escapeHtml(a.title)}</div>
                    <div class="text-sm text-muted">${escapeHtml(a.issuer)} · ${escapeHtml(a.date)}</div>
                  </div>
                  <span class="badge badge-amber">${escapeHtml(a.type)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="stack-list">
        <!-- Quick AI Career Assistant -->
        <div class="glass-card" style="border-color:rgba(6,182,212,0.34);">
          <div class="section-header" style="margin-bottom:10px;">
            <div>
              <h3 style="display:flex;align-items:center;gap:8px;"><span data-icon="sparkles"></span> AI Career Assistant</h3>
              <div class="section-subtitle">Instant skill gap &amp; career guidance</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <button class="btn btn-secondary btn-sm" id="dash-ai-gap">Analyze Skill Gap</button>
            <button class="btn btn-secondary btn-sm" id="dash-ai-career">Top Career Matches</button>
            <button class="btn btn-ghost btn-sm" data-nav="ai-studio">Full Studio &rarr;</button>
          </div>
          <div class="ai-output" id="dash-ai-output">Click a quick action above to run an instant analysis on your current profile, skills, and target role.</div>
        </div>

        <!-- Weekly Learning Velocity -->
        <div class="glass-card">
          <div class="section-header" style="margin-bottom:4px;">
            <div>
              <h3>Weekly Learning Velocity</h3>
              <div class="section-subtitle">48.6 focused hours logged this week</div>
            </div>
          </div>
          ${renderVelocityChart(s.weeklyVelocity)}
        </div>

        <!-- Upcoming Opportunities -->
        <div class="glass-card">
          <div class="section-header" style="margin-bottom:12px;">
            <h3>Upcoming Opportunities</h3>
            <button class="btn btn-ghost btn-sm" data-nav="opportunities">Explore</button>
          </div>
          <div class="stack-list">
            ${(bookmarkedOpps.length ? bookmarkedOpps : s.opportunities).slice(0, 3).map((op) => `
              <div class="list-row">
                <div>
                  <div style="font-weight:600;font-size:13.5px;">${escapeHtml(op.title)}</div>
                  <div class="text-sm text-muted">${escapeHtml(op.organizer)} · Due ${escapeHtml(op.deadline)}</div>
                </div>
                <span class="badge ${op.registered ? 'badge-emerald' : 'badge-cyan'}">${op.registered ? 'Registered' : op.type}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Recommended Next Actions -->
        <div class="glass-card">
          <h3 class="mb-12">Recommended Next Actions</h3>
          <div class="stack-list">
            ${lowestSkill ? `
              <div class="list-row">
                <div class="text-sm">Boost <strong>${escapeHtml(lowestSkill.name)}</strong> (${lowestSkill.level}% → ${lowestSkill.target}%)</div>
                <button class="btn btn-primary btn-sm" data-nav="learn">Upskill</button>
              </div>
            ` : ''}
            ${nextTask ? `
              <div class="list-row">
                <div class="text-sm">Complete: <strong>${escapeHtml(nextTask.text)}</strong></div>
                <button class="btn btn-secondary btn-sm" data-nav="roadmap">Track</button>
              </div>
            ` : ''}
            ${nextOpp ? `
              <div class="list-row">
                <div class="text-sm">Register for <strong>${escapeHtml(nextOpp.title)}</strong></div>
                <button class="btn btn-ghost btn-sm" data-nav="opportunities">View</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.navigate(btn.getAttribute('data-nav')));
  });

  container.querySelectorAll('[data-dash-task]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const [phaseId, taskId] = chk.getAttribute('data-dash-task').split(':');
      store.update((st) => {
        const phase = st.roadmap.find((p) => p.id === phaseId);
        if (!phase) return;
        const task = phase.tasks.find((t) => t.id === taskId);
        if (task) task.done = chk.checked;
        const allDone = phase.tasks.every((t) => t.done);
        const anyDone = phase.tasks.some((t) => t.done);
        phase.status = allDone ? 'completed' : anyDone ? 'in_progress' : 'upcoming';
      });
      ctx.toast('Roadmap milestone updated', 'success');
    });
  });

  const aiOut = container.querySelector('#dash-ai-output');
  container.querySelector('#dash-ai-gap').addEventListener('click', async () => {
    aiOut.textContent = 'Analyzing skill gaps against target role benchmark...';
    const res = await aiEngine.analyzeSkillGap(store.state, store.state.profile.targetRole);
    aiOut.textContent = `[${res.mode === 'live-gemini' ? 'Live Gemini AI' : 'Local Heuristic Engine'}]\n\n${res.text}`;
  });

  container.querySelector('#dash-ai-career').addEventListener('click', async () => {
    aiOut.textContent = 'Scoring career tracks against your skills and interests...';
    const res = await aiEngine.recommendCareers(store.state);
    aiOut.textContent = `[${res.mode === 'live-gemini' ? 'Live Gemini AI' : 'Local Heuristic Engine'}]\n\n${res.text}`;
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
