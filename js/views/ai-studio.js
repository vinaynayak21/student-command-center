import { store, CAREER_BENCHMARKS } from '../store.js';
import { aiEngine } from '../ai-engine.js';
import { api } from '../api.js';

let activeTool = 'career';

const TOOLS = [
  { id: 'career', label: 'Career Recommender' },
  { id: 'gap', label: 'Skill Gap Analyzer' },
  { id: 'roadmap', label: 'Roadmap Generator' },
  { id: 'projects', label: 'Project Idea Generator' },
  { id: 'resume', label: 'Resume Assistant' },
  { id: 'interview', label: 'Interview Prep' }
];

export function renderAIStudio(container, ctx) {
  const s = store.state;
  const isLive = api.hasLiveAIConfigured();

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><span data-icon="sparkles"></span> AI Career Studio</h1>
        <p class="section-subtitle">6 specialized intelligence tools powered by ${isLive ? 'Live Gemini AI' : 'Transparent Local Heuristic Engine'}.</p>
      </div>
      <button class="btn btn-secondary btn-sm" id="studio-config-ai">
        ${isLive ? '✓ Live Gemini AI Active' : 'Configure Gemini API Key'}
      </button>
    </div>

    <div class="filter-tabs mb-18">
      ${TOOLS.map((t) => `<button class="tab-btn ${activeTool === t.id ? 'active' : ''}" data-ai-tab="${t.id}">${t.label}</button>`).join('')}
    </div>

    <div class="glass-card" id="ai-tool-panel"></div>
  `;

  container.querySelector('#studio-config-ai').addEventListener('click', () => ctx.openSettings());
  container.querySelectorAll('[data-ai-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTool = btn.getAttribute('data-ai-tab');
      renderAIStudio(container, ctx);
    });
  });

  const panel = container.querySelector('#ai-tool-panel');
  renderActiveTool(panel, s, ctx);
}

function renderActiveTool(panel, s, ctx) {
  if (activeTool === 'career') {
    panel.innerHTML = `
      <h3 class="mb-12">Intelligent Career Recommendation Assistant</h3>
      <div class="form-group">
        <label class="form-label">Interests &amp; Focus Areas</label>
        <input class="form-control" id="ai-career-input" value="${escapeHtml(s.profile.interests.join(', '))}" />
      </div>
      <button class="btn btn-primary mb-12" id="run-ai-career"><span data-icon="sparkles"></span> Generate Career Matches</button>
      <div class="ai-output" id="ai-tool-out">Ready to evaluate your skills and interests across 5 high-growth tech tracks.</div>
    `;
    panel.querySelector('#run-ai-career').addEventListener('click', async () => {
      const out = panel.querySelector('#ai-tool-out');
      out.textContent = 'Running career recommendation analysis...';
      const res = await aiEngine.recommendCareers(store.state, panel.querySelector('#ai-career-input').value);
      out.textContent = formatResult(res);
    });
  } else if (activeTool === 'gap') {
    panel.innerHTML = `
      <h3 class="mb-12">Personalized Skill Gap Analyzer</h3>
      <div class="form-group">
        <label class="form-label">Benchmark Target Role</label>
        <select class="form-control" id="ai-gap-role">
          ${Object.keys(CAREER_BENCHMARKS).map((r) => `<option ${s.profile.targetRole === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-primary mb-12" id="run-ai-gap"><span data-icon="sparkles"></span> Run Skill Gap Audit</button>
      <div class="ai-output" id="ai-tool-out">Select a target role to compare your current skill levels against industry benchmarks.</div>
    `;
    panel.querySelector('#run-ai-gap').addEventListener('click', async () => {
      const out = panel.querySelector('#ai-tool-out');
      out.textContent = 'Auditing skill gaps...';
      const res = await aiEngine.analyzeSkillGap(store.state, panel.querySelector('#ai-gap-role').value);
      out.textContent = formatResult(res);
    });
  } else if (activeTool === 'roadmap') {
    panel.innerHTML = `
      <h3 class="mb-12">AI Learning Roadmap Generator</h3>
      <div class="grid-2">
        <div class="form-group"><label class="form-label">Target Goal</label><input class="form-control" id="ai-rm-goal" value="${escapeHtml(s.profile.targetRole)}" /></div>
        <div class="form-group"><label class="form-label">Timeframe (Weeks)</label><input class="form-control" type="number" id="ai-rm-weeks" min="4" max="24" value="8" /></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="btn btn-primary" id="run-ai-rm"><span data-icon="sparkles"></span> Generate Roadmap</button>
        <button class="btn btn-secondary hidden" id="import-ai-rm"><span data-icon="plus"></span> Import Milestones to My Roadmap</button>
      </div>
      <div class="ai-output" id="ai-tool-out">Generate a week-by-week plan and import it directly into your Roadmap tracker.</div>
    `;
    let lastStructured = null;
    panel.querySelector('#run-ai-rm').addEventListener('click', async () => {
      const out = panel.querySelector('#ai-tool-out');
      out.textContent = 'Synthesizing personalized roadmap...';
      const goal = panel.querySelector('#ai-rm-goal').value.trim() || s.profile.targetRole;
      const weeks = Number(panel.querySelector('#ai-rm-weeks').value) || 8;
      const res = await aiEngine.generateRoadmap(store.state, goal, weeks);
      lastStructured = res.structuredMilestones;
      panel.querySelector('#import-ai-rm').classList.remove('hidden');
      out.textContent = formatResult(res);
    });
    panel.querySelector('#import-ai-rm').addEventListener('click', () => {
      if (!lastStructured) return;
      store.update((st) => {
        lastStructured.forEach((m) => {
          st.roadmap.push({
            id: 'rm-' + Date.now() + Math.random().toString(16).slice(2, 6),
            phase: m.phase,
            title: m.title,
            eta: m.eta,
            status: 'upcoming',
            tasks: m.tasks.map((t, i) => ({ id: 't-' + Date.now() + i, text: t, done: false }))
          });
        });
      });
      ctx.toast('AI milestones imported into your Roadmap!', 'success');
    });
  } else if (activeTool === 'projects') {
    panel.innerHTML = `
      <h3 class="mb-12">AI Project Idea Generator</h3>
      <div class="form-group"><label class="form-label">Problem Domain</label><input class="form-control" id="ai-proj-domain" value="EdTech &amp; Developer Productivity" /></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="btn btn-primary" id="run-ai-proj"><span data-icon="sparkles"></span> Generate 3 Project Ideas</button>
        <button class="btn btn-secondary hidden" id="add-first-idea"><span data-icon="plus"></span> Add Top Idea to Showcase</button>
      </div>
      <div class="ai-output" id="ai-tool-out">Generate hackathon-grade project concepts tailored to your tech stack.</div>
    `;
    let generatedIdeas = [];
    panel.querySelector('#run-ai-proj').addEventListener('click', async () => {
      const out = panel.querySelector('#ai-tool-out');
      out.textContent = 'Brainstorming portfolio project ideas...';
      const domain = panel.querySelector('#ai-proj-domain').value.trim() || 'AI Productivity';
      const res = await aiEngine.generateProjectIdeas(store.state, domain);
      generatedIdeas = res.ideas || [];
      if (generatedIdeas.length) panel.querySelector('#add-first-idea').classList.remove('hidden');
      out.textContent = formatResult(res);
    });
    panel.querySelector('#add-first-idea').addEventListener('click', () => {
      const idea = generatedIdeas[0];
      if (!idea) return;
      store.update((st) => {
        st.projects.unshift({
          id: 'pr-' + Date.now(),
          title: idea.title,
          summary: idea.summary,
          stack: idea.stack,
          impact: 'Planned Capstone / Hackathon Build',
          githubUrl: '',
          liveUrl: '',
          featured: true,
          createdAt: new Date().toISOString().slice(0, 10)
        });
      });
      ctx.toast(`Added "${idea.title}" to Build & Showcase!`, 'success');
    });
  } else if (activeTool === 'resume') {
    panel.innerHTML = `
      <h3 class="mb-12">Resume Improvement Assistant</h3>
      <div class="form-group">
        <label class="form-label">Paste Resume Bullet or Summary</label>
        <textarea class="form-control" id="ai-resume-in">Built a student note app using React and Python that helps students study for exams.</textarea>
      </div>
      <button class="btn btn-primary mb-12" id="run-ai-resume"><span data-icon="sparkles"></span> Audit &amp; Rewrite</button>
      <div class="ai-output" id="ai-tool-out">Paste any resume bullet or summary above for ATS scoring and impact-driven rewrites.</div>
    `;
    panel.querySelector('#run-ai-resume').addEventListener('click', async () => {
      const out = panel.querySelector('#ai-tool-out');
      const txt = panel.querySelector('#ai-resume-in').value.trim();
      if (!txt) return ctx.toast('Please enter resume text to review', 'error');
      out.textContent = 'Auditing resume impact, verbs, and ATS alignment...';
      const res = await aiEngine.improveResume(txt, store.state.profile.targetRole);
      out.textContent = formatResult(res);
    });
  } else if (activeTool === 'interview') {
    panel.innerHTML = `
      <h3 class="mb-12">Interview Preparation Assistant</h3>
      <div class="form-group">
        <label class="form-label">Practice Question (${escapeHtml(s.profile.targetRole)})</label>
        <select class="form-control" id="ai-int-q">
          <option>Design a scalable semantic search &amp; RAG pipeline for 1M student documents. What are the latency and accuracy tradeoffs?</option>
          <option>Describe a challenging technical bug you resolved in a project and how you verified the fix.</option>
          <option>How would you optimize a slow React + API dashboard experiencing high p95 latency?</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Your Practice Answer</label>
        <textarea class="form-control" id="ai-int-a" placeholder="Type your structured technical or STAR answer here..."></textarea>
      </div>
      <button class="btn btn-primary mb-12" id="run-ai-int"><span data-icon="sparkles"></span> Evaluate My Answer</button>
      <div class="ai-output" id="ai-tool-out">Write your answer above to receive rubric scoring and concrete feedback.</div>
    `;
    panel.querySelector('#run-ai-int').addEventListener('click', async () => {
      const out = panel.querySelector('#ai-tool-out');
      const q = panel.querySelector('#ai-int-q').value;
      const a = panel.querySelector('#ai-int-a').value.trim();
      if (!a) return ctx.toast('Please write a practice answer first', 'error');
      out.textContent = 'Evaluating answer structure, depth, and tradeoffs...';
      const res = await aiEngine.evaluateInterviewAnswer(q, a, store.state.profile.targetRole);
      out.textContent = formatResult(res);
    });
  }
}

function formatResult(res) {
  const header = res.mode === 'live-gemini'
    ? '[Engine: Live Gemini AI]'
    : res.mode === 'local-heuristic-fallback'
      ? `[Engine: Local Heuristic Fallback — Live AI error: ${res.error}]`
      : '[Engine: Local Heuristic Analysis]';
  return `${header}\n\n${res.text}`;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
