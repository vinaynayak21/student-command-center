import { api } from './api.js';

export const CAREER_BENCHMARKS = {
  'AI/ML Engineer': {
    summary: 'Design, train, and deploy production machine learning systems, LLM pipelines, and intelligent agents.',
    avgSalary: '$115k – $165k',
    demand: 'Very High (+34% YoY)',
    requiredSkills: { Python: 90, 'Machine Learning': 85, 'Data Structures': 80, 'System Design': 75, 'TypeScript': 65, 'Cloud & DevOps': 70 },
    interests: ['AI & Neural Nets', 'Data Science', 'Research', 'Automation']
  },
  'Full-Stack Architect': {
    summary: 'Build end-to-end scalable web platforms with modern reactive UIs, resilient APIs, and distributed databases.',
    avgSalary: '$105k – $150k',
    demand: 'High (+22% YoY)',
    requiredSkills: { TypeScript: 90, 'React / Next.js': 88, 'System Design': 82, 'Cloud & DevOps': 75, Python: 70, 'Data Structures': 80 },
    interests: ['Web Architecture', 'UI/UX Engineering', 'APIs', 'Product Building']
  },
  'Product Engineer': {
    summary: 'Bridge user empathy, rapid prototyping, and full-stack engineering to ship high-impact user products.',
    avgSalary: '$100k – $145k',
    demand: 'High (+25% YoY)',
    requiredSkills: { TypeScript: 85, 'React / Next.js': 85, 'UI/UX Design': 80, 'System Design': 72, Python: 65, 'Data Structures': 70 },
    interests: ['Product Strategy', 'UI/UX Engineering', 'Startups', 'Growth']
  },
  'Cloud & DevOps Engineer': {
    summary: 'Automate CI/CD pipelines, Kubernetes infrastructure, observability, and zero-downtime cloud deployments.',
    avgSalary: '$110k – $155k',
    demand: 'High (+28% YoY)',
    requiredSkills: { 'Cloud & DevOps': 92, 'System Design': 85, Python: 78, 'Cybersecurity': 75, 'Data Structures': 70, TypeScript: 60 },
    interests: ['Distributed Systems', 'Infrastructure', 'Automation', 'Reliability']
  },
  'Cybersecurity Specialist': {
    summary: 'Defend cloud applications, audit smart/web architectures, and build threat-detection automation.',
    avgSalary: '$108k – $158k',
    demand: 'Very High (+31% YoY)',
    requiredSkills: { Cybersecurity: 92, 'Cloud & DevOps': 80, Python: 80, 'System Design': 78, 'Data Structures': 72, TypeScript: 60 },
    interests: ['Security', 'Networking', 'Ethical Hacking', 'Privacy']
  }
};

export function createDemoState() {
  return {
    profile: {
      name: 'Aarav Rao',
      headline: 'CS Junior · Building AI-Native Developer & Student Tools',
      university: 'National Institute of Technology',
      graduationYear: '2027',
      location: 'Bengaluru, India',
      targetRole: 'AI/ML Engineer',
      bio: 'Passionate computer science undergraduate focused on applied machine learning, distributed web architectures, and human-centered AI products. 3x hackathon finalist.',
      careerGoals: 'Secure a Summer 2027 AI/ML or Full-Stack Engineering internship at a high-growth tech company and ship 2 open-source AI developer tools.',
      interests: ['AI & Neural Nets', 'Product Building', 'Web Architecture', 'Automation'],
      github: 'https://github.com/aarav-rao',
      linkedin: 'https://linkedin.com/in/aarav-rao',
      portfolio: 'https://aaravrao.dev'
    },
    skills: [
      { id: 'sk-1', name: 'Python', category: 'Core', level: 84, target: 90, verified: true },
      { id: 'sk-2', name: 'Machine Learning', category: 'AI/ML', level: 72, target: 85, verified: true },
      { id: 'sk-3', name: 'TypeScript', category: 'Frontend', level: 78, target: 85, verified: true },
      { id: 'sk-4', name: 'React / Next.js', category: 'Frontend', level: 74, target: 80, verified: false },
      { id: 'sk-5', name: 'Data Structures', category: 'CS Core', level: 76, target: 85, verified: true },
      { id: 'sk-6', name: 'System Design', category: 'Architecture', level: 58, target: 75, verified: false },
      { id: 'sk-7', name: 'Cloud & DevOps', category: 'Infrastructure', level: 54, target: 70, verified: false }
    ],
    courses: [
      {
        id: 'cr-1',
        title: 'Applied LLM Engineering & RAG Systems',
        provider: 'DeepLearning.AI',
        category: 'AI/ML',
        duration: '14 hrs',
        modules: [
          { title: 'Embeddings & Vector Search', done: true },
          { title: 'Hybrid Retrieval & Reranking', done: true },
          { title: 'Agentic Tool Calling', done: false },
          { title: 'Evaluation & Guardrails', done: false }
        ]
      },
      {
        id: 'cr-2',
        title: 'System Design for High-Scale Applications',
        provider: 'ByteByteGo',
        category: 'Architecture',
        duration: '18 hrs',
        modules: [
          { title: 'Caching, CDNs & Load Balancing', done: true },
          { title: 'Database Sharding & Replication', done: false },
          { title: 'Event-Driven Queues (Kafka)', done: false }
        ]
      },
      {
        id: 'cr-3',
        title: 'Full-Stack TypeScript & Edge APIs',
        provider: 'Frontend Masters',
        category: 'Frontend',
        duration: '12 hrs',
        modules: [
          { title: 'Type-Safe API Contracts', done: true },
          { title: 'Streaming UI & Optimistic Updates', done: true },
          { title: 'Performance Profiling', done: true }
        ]
      },
      {
        id: 'cr-4',
        title: 'Docker, Kubernetes & GitHub Actions',
        provider: 'Cloud Native Academy',
        category: 'Infrastructure',
        duration: '16 hrs',
        modules: [
          { title: 'Multi-Stage Container Builds', done: true },
          { title: 'CI/CD Automated Pipelines', done: false },
          { title: 'Kubernetes Deployments', done: false }
        ]
      }
    ],
    opportunities: [
      {
        id: 'op-1',
        title: 'Global AI Agents Hackathon 2026',
        organizer: 'Google & Devpost',
        type: 'Hackathon',
        deadline: '2026-12-22',
        prize: '$25,000 + Cloud Credits',
        mode: 'Online',
        tags: ['AI Agents', 'LLM', 'Full-Stack'],
        bookmarked: true,
        registered: true
      },
      {
        id: 'op-2',
        title: 'Smart India Innovation Challenge',
        organizer: 'Ministry of Innovation',
        type: 'Competition',
        deadline: '2027-01-10',
        prize: '$10,000 Grant + Incubation',
        mode: 'Hybrid',
        tags: ['EdTech', 'AI', 'Social Impact'],
        bookmarked: true,
        registered: false
      },
      {
        id: 'op-3',
        title: 'MLH Fellowship — Open Source Track',
        organizer: 'Major League Hacking',
        type: 'Fellowship',
        deadline: '2027-01-25',
        prize: '$3,500 Stipend + Mentorship',
        mode: 'Remote',
        tags: ['Open Source', 'Python', 'TypeScript'],
        bookmarked: false,
        registered: false
      },
      {
        id: 'op-4',
        title: 'Cloud Native Student Summit',
        organizer: 'CNCF',
        type: 'Conference',
        deadline: '2027-02-05',
        prize: 'Travel Scholarship',
        mode: 'Bengaluru / Online',
        tags: ['Kubernetes', 'DevOps', 'Cloud'],
        bookmarked: false,
        registered: false
      }
    ],
    roadmap: [
      {
        id: 'rm-1',
        phase: 'Phase 1',
        title: 'CS & Algorithmic Foundations',
        status: 'completed',
        eta: 'Completed',
        tasks: [
          { id: 't-1', text: 'Master Python & TypeScript core syntax', done: true },
          { id: 't-2', text: 'Solve 120+ DSA problems (Trees, Graphs, DP)', done: true },
          { id: 't-3', text: 'Build Git/GitHub CI workflow habit', done: true }
        ]
      },
      {
        id: 'rm-2',
        phase: 'Phase 2',
        title: 'Applied AI & Full-Stack Mastery',
        status: 'in_progress',
        eta: 'In Progress · 4 Weeks Left',
        tasks: [
          { id: 't-4', text: 'Complete Applied LLM & RAG Systems course', done: true },
          { id: 't-5', text: 'Ship 2 production AI + Web projects with metrics', done: true },
          { id: 't-6', text: 'Complete System Design caching & sharding modules', done: false }
        ]
      },
      {
        id: 'rm-3',
        phase: 'Phase 3',
        title: 'Cloud Scale, Portfolio & Internships',
        status: 'upcoming',
        eta: 'Q1 2027',
        tasks: [
          { id: 't-7', text: 'Containerize capstone project with Docker & CI/CD', done: false },
          { id: 't-8', text: 'Complete 5 mock technical & system design interviews', done: false },
          { id: 't-9', text: 'Apply to 15+ targeted Summer 2027 internships', done: false }
        ]
      }
    ],
    jobs: [
      {
        id: 'jb-1',
        role: 'AI/ML Engineering Intern',
        company: 'Perplexity Labs',
        location: 'Remote',
        type: 'Internship',
        mode: 'Remote',
        stipend: '$6,500 / mo',
        requiredSkills: ['Python', 'Machine Learning', 'System Design', 'Data Structures'],
        status: 'applied',
        deadline: '2027-01-15'
      },
      {
        id: 'jb-2',
        role: 'Full-Stack Product Intern',
        company: 'Vercel',
        location: 'Remote (Global)',
        type: 'Internship',
        mode: 'Remote',
        stipend: '$6,000 / mo',
        requiredSkills: ['TypeScript', 'React / Next.js', 'System Design'],
        status: 'saved',
        deadline: '2027-01-20'
      },
      {
        id: 'jb-3',
        role: 'Software Engineer Intern — Cloud AI',
        company: 'Google',
        location: 'Bengaluru, India',
        type: 'Internship',
        mode: 'Hybrid',
        stipend: '₹1,25,000 / mo',
        requiredSkills: ['Python', 'Data Structures', 'Machine Learning', 'Cloud & DevOps'],
        status: 'interviewing',
        deadline: '2026-12-30'
      },
      {
        id: 'jb-4',
        role: 'Junior Applied AI Developer',
        company: 'Linearity Systems',
        location: 'Bengaluru, India',
        type: 'Full-Time',
        mode: 'Hybrid',
        stipend: '$42,000 / yr',
        requiredSkills: ['Python', 'TypeScript', 'React / Next.js', 'Machine Learning'],
        status: 'none',
        deadline: '2027-02-15'
      }
    ],
    projects: [
      {
        id: 'pr-1',
        title: 'NeuralNote — Semantic Lecture Synthesizer',
        summary: 'AI study companion that converts recorded STEM lectures into interactive concept graphs, flashcards, and spaced-repetition quizzes.',
        stack: ['Python', 'TypeScript', 'React', 'Vector DB'],
        impact: '420+ active campus beta users · 1st Runner-Up at DevFest',
        githubUrl: 'https://github.com/aarav-rao/neuralnote',
        liveUrl: 'https://neuralnote.demo',
        featured: true,
        createdAt: '2026-10-14'
      },
      {
        id: 'pr-2',
        title: 'PulseOps — Real-Time API Latency Watchdog',
        summary: 'Lightweight distributed health monitor with anomaly detection and Slack/Discord incident alerts for student hackathon teams.',
        stack: ['TypeScript', 'Node', 'Docker', 'WebSockets'],
        impact: '99.94% uptime across 18 student deployments',
        githubUrl: 'https://github.com/aarav-rao/pulseops',
        liveUrl: 'https://pulseops.demo',
        featured: true,
        createdAt: '2026-08-22'
      }
    ],
    achievements: [
      { id: 'ac-1', title: '1st Runner-Up — Campus DevFest AI Track', issuer: 'GDG Bengaluru', date: '2026-10', type: 'Award', credentialId: 'GDG-2026-441' },
      { id: 'ac-2', title: 'Machine Learning Specialization', issuer: 'Stanford / Coursera', date: '2026-07', type: 'Certificate', credentialId: 'CR-ML-9821' },
      { id: 'ac-3', title: '100+ LeetCode Algorithmic Streak', issuer: 'LeetCode', date: '2026-11', type: 'Milestone', credentialId: 'LC-STREAK-100' }
    ],
    notifications: [
      { id: 'n-1', text: 'Google Cloud AI Intern interview prep checklist is ready.', time: '12m ago', read: false },
      { id: 'n-2', text: 'Global AI Agents Hackathon submission closes in 19 days.', time: '2h ago', read: false },
      { id: 'n-3', text: 'Your Python skill reached 84% (6% from target).', time: '1d ago', read: true }
    ],
    weeklyVelocity: [4.5, 6.2, 5.4, 7.8, 8.5, 6.8, 9.4]
  };
}

class Store {
  constructor() {
    this.state = createDemoState();
    this.listeners = new Set();
    this.syncStatus = 'Initializing...';
    this._saveTimer = null;
  }

  async init() {
    await api.checkHealth();
    const loaded = await api.loadState();
    if (loaded && loaded.profile && Array.isArray(loaded.skills)) {
      this.state = loaded;
      this.syncStatus = api.backendAvailable ? 'Server Synced' : 'Local Mode';
    } else {
      this.state = createDemoState();
      const res = await api.saveState(this.state);
      this.syncStatus = res.target === 'server' ? 'Server Synced' : 'Local Mode';
    }
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.state));
  }

  update(mutator) {
    mutator(this.state);
    this.notify();
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(async () => {
      const res = await api.saveState(this.state);
      this.syncStatus = res.target === 'server' ? 'Server Synced' : 'Local Mode';
      const el = document.getElementById('sync-status-label');
      if (el) el.textContent = this.syncStatus;
    }, 180);
  }

  async resetDemo() {
    await api.resetState();
    this.state = createDemoState();
    const res = await api.saveState(this.state);
    this.syncStatus = res.target === 'server' ? 'Server Synced' : 'Local Mode';
    this.notify();
  }
}

export const store = new Store();

export function computeReadinessScore(state) {
  const skillAvg = state.skills.length
    ? state.skills.reduce((acc, s) => acc + Math.min(100, (s.level / Math.max(1, s.target)) * 100), 0) / state.skills.length
    : 0;

  const allTasks = state.roadmap.flatMap((m) => m.tasks);
  const roadmapPct = allTasks.length
    ? (allTasks.filter((t) => t.done).length / allTasks.length) * 100
    : 0;

  const projectScore = Math.min(100, state.projects.length * 35);
  return Math.round(skillAvg * 0.45 + roadmapPct * 0.35 + projectScore * 0.20);
}

export function computeSkillMatch(studentSkills, requiredSkills) {
  if (!requiredSkills || !requiredSkills.length) return 100;
  const map = new Map(studentSkills.map((s) => [s.name.toLowerCase(), s.level]));
  let total = 0;
  requiredSkills.forEach((req) => {
    const lvl = map.get(req.toLowerCase()) || 30;
    total += Math.min(100, (lvl / 80) * 100);
  });
  return Math.round(total / requiredSkills.length);
}
