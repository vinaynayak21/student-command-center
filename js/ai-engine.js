import { api } from './api.js';
import { CAREER_BENCHMARKS } from './store.js';

async function runPromptOrFallback(prompt, fallbackFn) {
  if (api.hasLiveAIConfigured()) {
    try {
      const resp = await api.generateWithLiveAI(prompt);
      return { mode: 'live-gemini', text: resp.text };
    } catch (err) {
      const fallback = fallbackFn();
      return {
        mode: 'local-heuristic-fallback',
        error: err.message,
        text: fallback
      };
    }
  }
  return { mode: 'local-heuristic', text: fallbackFn() };
}

export const aiEngine = {
  async recommendCareers(state, customInterests = '') {
    const prompt = `Act as a senior career strategist. Student: ${state.profile.name}, Target: ${state.profile.targetRole}, Skills: ${state.skills.map((s) => `${s.name}(${s.level}%)`).join(', ')}, Interests: ${customInterests || state.profile.interests.join(', ')}. Recommend top 3 career paths with match %, why it fits, and immediate next step.`;

    return runPromptOrFallback(prompt, () => {
      const skillMap = new Map(state.skills.map((s) => [s.name.toLowerCase(), s.level]));
      const interestTokens = (customInterests || state.profile.interests.join(' ')).toLowerCase();

      const scored = Object.entries(CAREER_BENCHMARKS).map(([role, info]) => {
        const reqEntries = Object.entries(info.requiredSkills);
        const skillScore = reqEntries.reduce((acc, [sk, reqLvl]) => {
          const cur = skillMap.get(sk.toLowerCase()) || 35;
          return acc + Math.min(100, (cur / reqLvl) * 100);
        }, 0) / reqEntries.length;

        const interestBonus = info.interests.some((i) => interestTokens.includes(i.toLowerCase().split(' ')[0])) ? 8 : 0;
        return { role, score: Math.min(98, Math.round(skillScore * 0.92 + interestBonus)), info };
      }).sort((a, b) => b.score - a.score);

      return scored.slice(0, 3).map((item, idx) =>
        `#${idx + 1} ${item.role} — ${item.score}% Match\n` +
        `• Outlook: ${item.info.demand} | Compensation: ${item.info.avgSalary}\n` +
        `• Why it fits: ${item.info.summary}\n` +
        `• Top focus skills: ${Object.keys(item.info.requiredSkills).slice(0, 4).join(', ')}`
      ).join('\n\n');
    });
  },

  async analyzeSkillGap(state, targetRole) {
    const role = targetRole || state.profile.targetRole;
    const prompt = `Perform a skill gap analysis for ${role}. Student skills: ${state.skills.map((s) => `${s.name}: ${s.level}%`).join(', ')}. Identify critical gaps, priority order, and estimated weeks to close them.`;

    return runPromptOrFallback(prompt, () => {
      const benchmark = CAREER_BENCHMARKS[role] || CAREER_BENCHMARKS['AI/ML Engineer'];
      const skillMap = new Map(state.skills.map((s) => [s.name.toLowerCase(), s.level]));
      const gaps = Object.entries(benchmark.requiredSkills).map(([name, req]) => {
        const current = skillMap.get(name.toLowerCase()) || 0;
        const delta = Math.max(0, req - current);
        return { name, current, req, delta };
      }).sort((a, b) => b.delta - a.delta);

      const totalWeeks = Math.max(2, Math.ceil(gaps.reduce((a, g) => a + g.delta, 0) / 18));
      const lines = gaps.map((g) => {
        const status = g.delta === 0 ? 'READY' : g.delta <= 12 ? 'CLOSE' : 'PRIORITY GAP';
        return `• ${g.name}: ${g.current}% / ${g.req}% target (${status}${g.delta > 0 ? `, -${g.delta}%` : ''})`;
      });

      return `Skill Gap Audit for ${role}\nEstimated Time to Target Readiness: ~${totalWeeks} weeks\n\n${lines.join('\n')}\n\nRecommended Action: Focus first on ${gaps[0].name} and ${gaps[1]?.name || 'system projects'} through hands-on builds.`;
    });
  },

  async generateRoadmap(state, goal, weeks = 8) {
    const prompt = `Create a ${weeks}-week structured learning & career roadmap for goal: "${goal}". Student current skills: ${state.skills.map((s) => `${s.name}(${s.level}%)`).join(', ')}.`;

    const result = await runPromptOrFallback(prompt, () => {
      const split = Math.max(2, Math.floor(weeks / 3));
      return [
        `Weeks 1–${split}: Core Mastery & Foundations`,
        `• Close primary skill gaps for ${goal}`,
        `• Complete 2 targeted deep-dive course modules`,
        ``,
        `Weeks ${split + 1}–${split * 2}: Build & Ship Flagship Project`,
        `• Architect and deploy a measurable portfolio project`,
        `• Document architecture, benchmarks, and live demo`,
        ``,
        `Weeks ${split * 2 + 1}–${weeks}: Opportunities & Interview Sprint`,
        `• Enter 1 hackathon or open-source sprint`,
        `• Complete 4 mock interviews and submit targeted applications`
      ].join('\n');
    });

    result.structuredMilestones = [
      {
        phase: 'AI Plan · Phase 1',
        title: `${goal}: Core Foundations`,
        eta: `Weeks 1–${Math.max(2, Math.floor(weeks / 3))}`,
        tasks: [
          `Audit and close top 2 skill gaps for ${goal}`,
          `Finish core technical modules & practice drills`
        ]
      },
      {
        phase: 'AI Plan · Phase 2',
        title: `${goal}: Flagship Build`,
        eta: `Weeks ${Math.max(2, Math.floor(weeks / 3)) + 1}–${weeks}`,
        tasks: [
          `Build and deploy a production-grade ${goal} project`,
          `Run mock interviews and apply to matching roles`
        ]
      }
    ];
    return result;
  },

  async generateProjectIdeas(state, domain) {
    const prompt = `Generate 3 hackathon-winning portfolio project ideas in "${domain}" tailored for a student targeting ${state.profile.targetRole} with skills: ${state.skills.map((s) => s.name).join(', ')}. Include title, problem, stack, and measurable impact.`;
    const stack = state.skills.slice(0, 4).map((s) => s.name);
    const defaultIdeas = [
      {
        title: `${domain} Copilot Studio`,
        summary: `Intelligent workflow assistant for ${domain} that automates diagnostics, live telemetry, and actionable recommendations.`,
        stack: [...stack.slice(0, 3), 'REST API']
      },
      {
        title: `OpenBench — ${domain} Evaluator`,
        summary: `Automated benchmarking & reliability dashboard comparing accuracy, latency, and cost across ${domain} pipelines.`,
        stack: ['Python', 'TypeScript', 'Docker']
      },
      {
        title: `PulseGraph for ${domain}`,
        summary: `Real-time knowledge graph & anomaly detector helping teams spot bottlenecks before production incidents.`,
        stack: ['React / Next.js', 'Python', 'Cloud & DevOps']
      }
    ];

    const result = await runPromptOrFallback(prompt, () => {
      return defaultIdeas.map((id, i) => `Idea ${i + 1}: ${id.title}\n• Problem & Value: ${id.summary}\n• Suggested Stack: ${id.stack.join(', ')}`).join('\n\n');
    });

    result.ideas = defaultIdeas;
    return result;
  },

  async improveResume(resumeText, targetRole) {
    const prompt = `Review and improve this student resume snippet for a ${targetRole} role. Score ATS readiness, highlight missing metrics/action verbs, and provide rewritten bullets:\n\n${resumeText}`;

    return runPromptOrFallback(prompt, () => {
      const text = resumeText.trim();
      const hasNumbers = /\d+%|\$\d+|\d+x|\d+\+/.test(text);
      const strongVerbs = ['architected', 'engineered', 'built', 'reduced', 'improved', 'launched', 'automated', 'scaled', 'designed'];
      const verbCount = strongVerbs.filter((v) => text.toLowerCase().includes(v)).length;
      const wordCount = text.split(/\s+/).filter(Boolean).length;

      let score = 52;
      if (hasNumbers) score += 20;
      if (verbCount >= 2) score += 15;
      if (wordCount >= 25) score += 8;

      const suggestions = [];
      if (!hasNumbers) suggestions.push('• Add quantifiable impact (e.g., "reduced latency by 38%", "served 400+ users").');
      if (verbCount < 2) suggestions.push('• Start bullets with high-impact engineering verbs: Architected, Automated, Scaled, Reduced.');
      suggestions.push(`• Align keywords with ${targetRole}: include architecture, testing, and deployment outcomes.`);

      return `Resume Audit Score: ${Math.min(96, score)}/100\n\nKey Improvements:\n${suggestions.join('\n')}\n\nRewritten High-Impact Bullet Example:\n"Architected and deployed an end-to-end ${targetRole} pipeline using Python & TypeScript, cutting manual workflow time by 45% across 300+ active student users."`;
    });
  },

  async evaluateInterviewAnswer(question, answer, targetRole) {
    const prompt = `Evaluate this ${targetRole} interview answer.\nQuestion: ${question}\nCandidate Answer: ${answer}\nGive a score /10, strengths, and concrete improvement advice.`;

    return runPromptOrFallback(prompt, () => {
      const words = answer.trim().split(/\s+/).filter(Boolean).length;
      const hasStructure = /because|result|impact|tradeoff|complexity|latency|scale|first|then/i.test(answer);
      const hasMetrics = /\d+/.test(answer);
      let score = 4;
      if (words >= 30) score += 2;
      if (hasStructure) score += 2;
      if (hasMetrics) score += 1;

      return `Interview Evaluation (${Math.min(10, score)}/10)\n\n` +
        `• Clarity & Depth: ${words >= 30 ? 'Good detail and explanation length.' : 'Too brief — expand on architecture, tradeoffs, and edge cases.'}\n` +
        `• Engineering Reasoning: ${hasStructure ? 'Strong causal reasoning and tradeoff awareness detected.' : 'Explicitly state tradeoffs (latency vs accuracy, time vs space) and final outcome.'}\n` +
        `• Next Drill Tip: Anchor your answer with Situation → Technical Choice → Measurable Result.`;
    });
  }
};
