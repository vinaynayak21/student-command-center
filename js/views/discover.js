import { store, CAREER_BENCHMARKS } from '../store.js';

const ALL_INTERESTS = [
  'AI & Neural Nets', 'Web Architecture', 'UI/UX Engineering', 'Product Building',
  'Distributed Systems', 'Data Science', 'Security', 'Automation', 'Startups', 'Open Source'
];

let quizPrefs = { focus: 'ai', style: 'builder', scale: 'product' };

export function renderDiscover(container, ctx) {
  const s = store.state;
  const skillMap = new Map(s.skills.map((sk) => [sk.name.toLowerCase(), sk.level]));

  const rankedTracks = Object.entries(CAREER_BENCHMARKS).map(([role, info]) => {
    const reqs = Object.entries(info.requiredSkills);
    const skillFit = reqs.reduce((acc, [name, req]) => {
      const cur = skillMap.get(name.toLowerCase()) || 35;
      return acc + Math.min(100, (cur / req) * 100);
    }, 0) / reqs.length;

    const interestOverlap = info.interests.filter((i) => s.profile.interests.includes(i)).length * 5;
    let quizBonus = 0;
    if (quizPrefs.focus === 'ai' && role.includes('AI')) quizBonus += 8;
    if (quizPrefs.focus === 'web' && (role.includes('Full-Stack') || role.includes('Product'))) quizBonus += 8;
    if (quizPrefs.focus === 'infra' && (role.includes('Cloud') || role.includes('Cyber'))) quizBonus += 8;

    const match = Math.min(99, Math.round(skillFit * 0.85 + interestOverlap + quizBonus));
    return { role, info, match };
  }).sort((a, b) => b.match - a.match);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="compass"></span> 1. Discover — Career &amp; Interest Explorer</h1>
        <p class="section-subtitle">Explore high-growth tech paths, align your interests, and calibrate your target career role.</p>
      </div>
      <span class="badge badge-cyan">Active Target: ${escapeHtml(s.profile.targetRole)}</span>
    </div>

    <div class="grid-2 mb-18">
      <div class="glass-card">
        <h3 class="mb-12">Your Interest Signals</h3>
        <p class="text-sm text-muted mb-12">Select topics that energize you. Career match scores update live.</p>
        <div class="tags-row">
          ${ALL_INTERESTS.map((interest) => {
            const active = s.profile.interests.includes(interest);
            return `<button class="tab-btn ${active ? 'active' : ''}" data-interest="${escapeHtml(interest)}">${active ? '✓ ' : '+ '}${escapeHtml(interest)}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="glass-card">
        <h3 class="mb-12">Aptitude &amp; Work-Style Calibration</h3>
        <div class="form-group">
          <label class="form-label">Primary Technical Fascination</label>
          <select class="form-control" id="quiz-focus">
            <option value="ai" ${quizPrefs.focus === 'ai' ? 'selected' : ''}>Intelligent Models, Data &amp; AI Agents</option>
            <option value="web" ${quizPrefs.focus === 'web' ? 'selected' : ''}>Interactive Products, APIs &amp; Full-Stack Apps</option>
            <option value="infra" ${quizPrefs.focus === 'infra' ? 'selected' : ''}>Cloud Scale, Reliability &amp; Security</option>
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Preferred Impact Mode</label>
          <select class="form-control" id="quiz-style">
            <option value="builder" ${quizPrefs.style === 'builder' ? 'selected' : ''}>Rapid Prototyping &amp; Shipping Features</option>
            <option value="architect" ${quizPrefs.style === 'architect' ? 'selected' : ''}>Deep Systems Architecture &amp; Optimization</option>
          </select>
        </div>
      </div>
    </div>

    <h3 class="mb-12">Ranked Career Possibilities</h3>
    <div class="grid-3">
      ${rankedTracks.map(({ role, info, match }) => {
        const isTarget = s.profile.targetRole === role;
        return `
          <div class="glass-card interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;${isTarget ? 'border-color:var(--accent-cyan);' : ''}">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                <span class="badge ${match >= 80 ? 'badge-emerald' : 'badge-cyan'}">${match}% Match</span>
                ${isTarget ? '<span class="badge badge-violet">Current Target</span>' : ''}
              </div>
              <h3 style="font-size:18px;margin-bottom:6px;">${escapeHtml(role)}</h3>
              <p class="text-sm text-muted" style="margin:0 0 12px;">${escapeHtml(info.summary)}</p>
              <div class="glass-inset" style="padding:10px 12px;font-size:12.5px;margin-bottom:10px;">
                <div><strong>Demand:</strong> ${escapeHtml(info.demand)}</div>
                <div><strong>Typical Comp:</strong> ${escapeHtml(info.avgSalary)}</div>
              </div>
              <div class="tags-row">
                ${Object.keys(info.requiredSkills).slice(0, 4).map((sk) => `<span class="badge">${escapeHtml(sk)}</span>`).join('')}
              </div>
            </div>
            <button class="btn ${isTarget ? 'btn-ghost' : 'btn-primary'}" data-set-role="${escapeHtml(role)}" ${isTarget ? 'disabled' : ''}>
              ${isTarget ? 'Active Target Role' : 'Set as Target Role'}
            </button>
          </div>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('[data-interest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const interest = btn.getAttribute('data-interest');
      store.update((st) => {
        const idx = st.profile.interests.indexOf(interest);
        if (idx >= 0) st.profile.interests.splice(idx, 1);
        else st.profile.interests.push(interest);
      });
    });
  });

  container.querySelector('#quiz-focus').addEventListener('change', (e) => {
    quizPrefs.focus = e.target.value;
    renderDiscover(container, ctx);
  });
  container.querySelector('#quiz-style').addEventListener('change', (e) => {
    quizPrefs.style = e.target.value;
    renderDiscover(container, ctx);
  });

  container.querySelectorAll('[data-set-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.getAttribute('data-set-role');
      store.update((st) => {
        st.profile.targetRole = role;
      });
      ctx.toast(`Target career role updated to ${role}`, 'success');
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
