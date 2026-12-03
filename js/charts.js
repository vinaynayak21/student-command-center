export function renderSkillRadar(skills) {
  const items = skills.slice(0, 6);
  if (items.length < 3) {
    return '<div class="text-muted text-sm">Add at least 3 skills to display radar analytics.</div>';
  }
  const width = 340;
  const height = 270;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = 88;
  const count = items.length;

  const pointAt = (idx, pct) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const rings = [25, 50, 75, 100].map((pct) => {
    const pts = items.map((_, i) => pointAt(i, pct).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
  }).join('');

  const axes = items.map((s, i) => {
    const [x, y] = pointAt(i, 100);
    const [lx, ly] = pointAt(i, 122);
    return `
      <line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,0.18)" stroke-width="1" />
      <text x="${lx}" y="${ly}" fill="#cbd5e1" font-size="10.5" font-weight="600" text-anchor="middle" dominant-baseline="middle">${escapeXml(s.name)}</text>
    `;
  }).join('');

  const targetPoly = items.map((s, i) => pointAt(i, s.target).join(',')).join(' ');
  const currentPoly = items.map((s, i) => pointAt(i, s.level).join(',')).join(' ');

  const dots = items.map((s, i) => {
    const [x, y] = pointAt(i, s.level);
    return `<circle cx="${x}" cy="${y}" r="4" fill="#06b6d4" stroke="#030612" stroke-width="1.5"><title>${escapeXml(s.name)}: ${s.level}% / ${s.target}%</title></circle>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:340px;display:block;margin:0 auto;">
      <defs>
        <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.35" />
        </linearGradient>
      </defs>
      ${rings}
      ${axes}
      <polygon points="${targetPoly}" fill="rgba(139,92,246,0.10)" stroke="#8b5cf6" stroke-width="1.5" stroke-dasharray="4 3" />
      <polygon points="${currentPoly}" fill="url(#radarFill)" stroke="#38bdf8" stroke-width="2" />
      ${dots}
    </svg>
    <div style="display:flex;justify-content:center;gap:16px;font-size:11.5px;color:var(--text-muted);margin-top:4px;">
      <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#38bdf8;margin-right:5px;"></span>Current</span>
      <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;border:1.5px dashed #8b5cf6;margin-right:5px;"></span>Target</span>
    </div>
  `;
}

export function renderVelocityChart(values = []) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxVal = Math.max(10, ...values);
  return `
    <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px;height:145px;padding-top:16px;">
      ${values.map((v, i) => {
        const hPct = Math.round((v / maxVal) * 100);
        return `
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;">
            <span class="mono" style="font-size:10.5px;color:var(--accent-cyan);">${v}h</span>
            <div style="width:100%;max-width:34px;height:${hPct}%;min-height:8px;border-radius:8px 8px 4px 4px;background:linear-gradient(180deg,#06b6d4 0%,#3b82f6 55%,#8b5cf6 100%);box-shadow:0 4px 14px rgba(59,130,246,0.28);transition:height 300ms ease;" title="${days[i]}: ${v} hrs"></div>
            <span style="font-size:11px;color:var(--text-muted);">${days[i]}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderProgressRing(percent, size = 86) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b82f6" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#06b6d4" />
        </linearGradient>
      </defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="${stroke}" />
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#ringGrad)" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${offset}" transform="rotate(-90 ${size / 2} ${size / 2})" />
      <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="#f8fafc" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="${Math.round(size * 0.22)}">${percent}%</text>
    </svg>
  `;
}

function escapeXml(str) {
  return String(str).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}
