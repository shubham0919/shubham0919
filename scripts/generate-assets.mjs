#!/usr/bin/env node
/**
 * Siddita-style profile cards for Shubham Sonwane.
 * Each card: desktop (1200) + mobile (480), dark + light.
 * Original art — not a copy of Siddita's assets.
 */
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "assets");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const DW = 1200;
const MW = 480;

const themes = {
  dark: {
    mode: "dark",
    bg: "#0B1220",
    panel: "#111827",
    panel2: "#0F172A",
    border: "#1E293B",
    text: "#F1F5F9",
    muted: "#94A3B8",
    dim: "#64748B",
    accent: "#2DD4BF",
    accent2: "#38BDF8",
    accentDeep: "#0F766E",
    chipBg: "#0F1C24",
    chipBorder: "#1F3A3A",
    soft: "rgba(45,212,191,0.14)",
    soft2: "rgba(56,189,248,0.10)",
    grid: "rgba(148,163,184,0.08)",
    shadow: 0.4,
  },
  light: {
    mode: "light",
    bg: "#F8FAFC",
    panel: "#FFFFFF",
    panel2: "#F1F5F9",
    border: "#E2E8F0",
    text: "#0F172A",
    muted: "#475569",
    dim: "#64748B",
    accent: "#0F766E",
    accent2: "#0284C7",
    accentDeep: "#115E59",
    chipBg: "#ECFDF5",
    chipBorder: "#99F6E4",
    soft: "rgba(15,118,110,0.10)",
    soft2: "rgba(2,132,199,0.08)",
    grid: "rgba(15,23,42,0.06)",
    shadow: 0.08,
  },
};

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const FONT = `'Segoe UI', -apple-system, 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

function baseStyle(t) {
  // Note: avoid opacity:0 entrance animations — GitHub/img first paint & screenshots
  // would otherwise show empty cards.
  return `
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
.float { animation: float 6s ease-in-out infinite; }
@keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
.spin { animation: spin 26s linear infinite; transform-origin: center; transform-box: fill-box; }
@keyframes spin { to { transform: rotate(360deg) } }
.pulse { animation: pulse 2.4s ease-in-out infinite; }
@keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
.twinkle { animation: twinkle 3.2s ease-in-out infinite; }
@keyframes twinkle { 0%,100% { opacity: .25 } 50% { opacity: .95 } }
.dash { stroke-dasharray: 5 9; animation: dash 14s linear infinite; }
@keyframes dash { to { stroke-dashoffset: -220 } }
`;
}

function defs(t, id = "") {
  return `
<defs>
  <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="${t.panel}"/>
    <stop offset="100%" stop-color="${t.panel2}"/>
  </linearGradient>
  <linearGradient id="accent${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${t.accentDeep}" stop-opacity="0"/>
    <stop offset="35%" stop-color="${t.accent}"/>
    <stop offset="100%" stop-color="${t.accent2}" stop-opacity="0.45"/>
  </linearGradient>
  <radialGradient id="glow${id}" cx="85%" cy="20%" r="50%">
    <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.mode === "dark" ? 0.22 : 0.14}"/>
    <stop offset="55%" stop-color="${t.accent2}" stop-opacity="${t.mode === "dark" ? 0.1 : 0.06}"/>
    <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
  </radialGradient>
  <pattern id="grid${id}" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0H0V32" fill="none" stroke="${t.grid}" stroke-width="1"/>
  </pattern>
  <filter id="sh${id}" x="-8%" y="-12%" width="116%" height="130%">
    <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#000" flood-opacity="${t.shadow}"/>
  </filter>
</defs>`;
}

function cardBg(t, w, h, id = "") {
  return `
${defs(t, id)}
<rect width="${w}" height="${h}" rx="28" fill="url(#bg${id})" stroke="${t.border}" stroke-width="1.5" filter="url(#sh${id})"/>
<rect width="${w}" height="${h}" rx="28" fill="url(#glow${id})"/>
<rect width="${w}" height="${h}" rx="28" fill="url(#grid${id})" opacity=".85"/>
<rect x="2" y="2" width="${w - 4}" height="3" rx="2" fill="url(#accent${id})"/>
`;
}

function label(t, x, y, text) {
  return `<text x="${x}" y="${y}" fill="${t.accent}" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="0.16em">${esc(text)}</text>`;
}

function write(name, svg) {
  writeFileSync(join(OUT, `${name}.svg`), svg);
}

/* ---------------- HERO ---------------- */
function wireframeArt(t, cx, cy, scale = 1) {
  return `
<g transform="translate(${cx},${cy}) scale(${scale})" class="float">
  <g class="spin" style="transform-origin:0px 0px">
    <circle r="78" fill="none" stroke="${t.accent}" stroke-width="1.4" opacity=".45" class="dash"/>
    <circle r="48" fill="none" stroke="${t.accent2}" stroke-width="1.2" opacity=".55"/>
    <path d="M0 -58 L50 -18 L31 50 L-31 50 L-50 -18 Z" fill="none" stroke="${t.accent}" stroke-width="1.8" opacity=".85"/>
    <circle cx="0" cy="-58" r="4" fill="${t.accent}"/>
    <circle cx="50" cy="-18" r="3.2" fill="${t.accent2}"/>
    <circle cx="31" cy="50" r="3.2" fill="${t.accent}"/>
    <circle cx="-31" cy="50" r="3.2" fill="${t.accent2}"/>
    <circle cx="-50" cy="-18" r="3.2" fill="${t.accent}"/>
    <circle r="5" fill="${t.text}"/>
    <line x1="0" y1="-58" x2="0" y2="0" stroke="${t.accent}" stroke-width="1" opacity=".5"/>
    <line x1="50" y1="-18" x2="0" y2="0" stroke="${t.accent}" stroke-width="1" opacity=".4"/>
    <line x1="-50" y1="-18" x2="0" y2="0" stroke="${t.accent}" stroke-width="1" opacity=".4"/>
  </g>
  ${[0, 1, 2, 3, 4, 5]
    .map((i) => {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * 100;
      const y = Math.sin(a) * 100;
      const delay = (i * 0.45).toFixed(2);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${t.accent}" class="twinkle"/>`;
    })
    .join("")}
</g>`;
}

function heroDesktop(t) {
  const h = 460;
  const id = "h";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
<g>
  ${label(t, 64, 78, "FULL STACK DEVELOPER")}
  <text x="64" y="168" fill="${t.text}" font-size="64" font-weight="750" letter-spacing="-0.03em">Shubham Sonwane</text>
  <text x="64" y="220" fill="${t.muted}" font-size="26" font-weight="600">Full Stack · AI Agents · Real-Time 3D</text>
  <text x="64" y="268" fill="${t.dim}" font-size="18">Node.js · TypeScript · Next.js — shipping production systems for founders worldwide.</text>
  <g transform="translate(64,310)">
    <rect width="360" height="44" rx="22" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
    <circle cx="22" cy="22" r="5" fill="${t.accent}" class="pulse"/>
    <text x="40" y="28" fill="${t.accent}" font-size="15" font-weight="650">Available for contract · remote worldwide</text>
  </g>
</g>
${wireframeArt(t, 980, 210, 1.15)}
</svg>`;
}

function heroMobile(t) {
  const h = 560;
  const id = "hm";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
<g>
  ${label(t, 28, 48, "FULL STACK DEVELOPER")}
  <text x="28" y="108" fill="${t.text}" font-size="34" font-weight="750" letter-spacing="-0.02em">Shubham</text>
  <text x="28" y="148" fill="${t.text}" font-size="34" font-weight="750" letter-spacing="-0.02em">Sonwane</text>
  <text x="28" y="190" fill="${t.muted}" font-size="16" font-weight="600">Full Stack · AI Agents · Real-Time 3D</text>
  <text x="28" y="224" fill="${t.dim}" font-size="14">Node.js · TypeScript · Next.js</text>
  <text x="28" y="246" fill="${t.dim}" font-size="14">Shipping for founders worldwide.</text>
  <g transform="translate(28,280)">
    <rect width="300" height="40" rx="20" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
    <circle cx="20" cy="20" r="4.5" fill="${t.accent}" class="pulse"/>
    <text x="36" y="26" fill="${t.accent}" font-size="13" font-weight="650">Available · contract · remote</text>
  </g>
</g>
${wireframeArt(t, 240, 430, 0.72)}
</svg>`;
}

/* ---------------- IMPACT ---------------- */
const impacts = [
  { value: "~60%", label: "faster renders", sub: "Electron → Tauri rewrite" },
  { value: "~40%", label: "lower p95 latency", sub: "API query + caching work" },
  { value: "500+", label: "production users", sub: "M84 platform in production" },
  { value: "1,000+", label: "receipts / month", sub: "~95% OCR field accuracy" },
  { value: "15+", label: "freelance projects", sub: "e-commerce, SaaS, tools" },
  { value: "same-day", label: "releases", sub: "from multi-day manual deploys" },
];

function impactDesktop(t) {
  const h = 360;
  const id = "i";
  const cards = impacts
    .map((m, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 48 + col * 370;
      const y = 100 + row * 120;
      return `
      <g transform="translate(${x},${y})">
        <rect width="350" height="104" rx="18" fill="${t.panel}" stroke="${t.border}"/>
        <rect x="0" y="0" width="5" height="104" rx="2" fill="${t.accent}"/>
        <text x="24" y="44" fill="${t.accent}" font-size="34" font-weight="750">${esc(m.value)}</text>
        <text x="24" y="72" fill="${t.text}" font-size="16" font-weight="650">${esc(m.label)}</text>
        <text x="24" y="92" fill="${t.dim}" font-size="13">${esc(m.sub)}</text>
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
${label(t, 48, 56, "IMPACT")}
<text x="48" y="82" fill="${t.muted}" font-size="16">Numbers from shipped production work</text>
${cards}
</svg>`;
}

function impactMobile(t) {
  const h = 720;
  const id = "im";
  const cards = impacts
    .map((m, i) => {
      const y = 90 + i * 100;
      return `
      <g transform="translate(24,${y})">
        <rect width="432" height="88" rx="16" fill="${t.panel}" stroke="${t.border}"/>
        <rect x="0" y="0" width="4" height="88" rx="2" fill="${t.accent}"/>
        <text x="20" y="38" fill="${t.accent}" font-size="26" font-weight="750">${esc(m.value)}</text>
        <text x="140" y="34" fill="${t.text}" font-size="15" font-weight="650">${esc(m.label)}</text>
        <text x="140" y="56" fill="${t.dim}" font-size="12">${esc(m.sub)}</text>
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
${label(t, 24, 44, "IMPACT")}
<text x="24" y="68" fill="${t.muted}" font-size="13">Numbers from shipped production work</text>
${cards}
</svg>`;
}

/* ---------------- HOW I WORK ---------------- */
const steps = [
  { n: "01", title: "Scope with founders", body: "Direct scoping, estimating, and architecture decisions across time zones — no PM layer." },
  { n: "02", title: "Architect the system", body: "APIs, data model, LLM tool-calling / RAG paths, and real-time rendering where it matters." },
  { n: "03", title: "Ship the product", body: "Next.js + Node.js (Fastify/Express), GraphQL, Redis, Postgres — production-ready UI and APIs." },
  { n: "04", title: "Deploy end-to-end", body: "Docker builds, CI/CD, Firebase / Cloudflare / Azure — same-day releases without a platform team." },
];

function howDesktop(t) {
  const h = 420;
  const id = "q";
  const cols = steps
    .map((s, i) => {
      const x = 48 + i * 280;
      return `
      <g transform="translate(${x},110)">
        <rect width="260" height="260" rx="20" fill="${t.panel}" stroke="${t.border}"/>
        <text x="24" y="48" fill="${t.accent}" font-family="${MONO}" font-size="22" font-weight="700">${s.n}</text>
        <text x="24" y="90" fill="${t.text}" font-size="18" font-weight="700">${esc(s.title)}</text>
        <foreignObject x="24" y="110" width="212" height="120">
          <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:${FONT};font-size:14px;line-height:1.45;color:${t.muted}">${esc(s.body)}</div>
        </foreignObject>
      </g>`;
    })
    .join("");

  // Avoid foreignObject for GitHub reliability — use tspans instead
  const colsSafe = steps
    .map((s, i) => {
      const x = 48 + i * 280;
      const words = s.body.split(" ");
      const lines = [];
      let cur = "";
      for (const w of words) {
        const next = (cur + " " + w).trim();
        if (next.length > 28) {
          lines.push(cur);
          cur = w;
        } else cur = next;
      }
      if (cur) lines.push(cur);
      const textLines = lines
        .slice(0, 5)
        .map((ln, li) => `<text x="24" y="${120 + li * 22}" fill="${t.muted}" font-size="14">${esc(ln)}</text>`)
        .join("");
      return `
      <g transform="translate(${x},110)">
        <rect width="260" height="260" rx="20" fill="${t.panel}" stroke="${t.border}"/>
        <text x="24" y="48" fill="${t.accent}" font-family="${MONO}" font-size="22" font-weight="700">${s.n}</text>
        <text x="24" y="90" fill="${t.text}" font-size="18" font-weight="700">${esc(s.title)}</text>
        ${textLines}
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
${label(t, 48, 56, "HOW I WORK")}
<text x="48" y="84" fill="${t.muted}" font-size="16">From founder chat to production — end to end</text>
${colsSafe}
</svg>`;
}

function howMobile(t) {
  const h = 780;
  const id = "qm";
  const rows = steps
    .map((s, i) => {
      const y = 90 + i * 165;
      const words = s.body.split(" ");
      const lines = [];
      let cur = "";
      for (const w of words) {
        const next = (cur + " " + w).trim();
        if (next.length > 42) {
          lines.push(cur);
          cur = w;
        } else cur = next;
      }
      if (cur) lines.push(cur);
      const textLines = lines
        .slice(0, 3)
        .map((ln, li) => `<text x="78" y="${58 + li * 20}" fill="${t.muted}" font-size="13">${esc(ln)}</text>`)
        .join("");
      return `
      <g transform="translate(24,${y})">
        <rect width="432" height="148" rx="16" fill="${t.panel}" stroke="${t.border}"/>
        <text x="20" y="40" fill="${t.accent}" font-family="${MONO}" font-size="18" font-weight="700">${s.n}</text>
        <text x="78" y="38" fill="${t.text}" font-size="16" font-weight="700">${esc(s.title)}</text>
        ${textLines}
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
${label(t, 24, 44, "HOW I WORK")}
<text x="24" y="68" fill="${t.muted}" font-size="13">From founder chat to production</text>
${rows}
</svg>`;
}

/* ---------------- SELECTED WORK ---------------- */
const projects = [
  {
    title: "Conversational Booking Agent",
    impact: "Books vessels & returns live status in-chat via tool calling, RAG, and memory.",
    stack: "OpenAI · Anthropic · Node.js · RAG",
  },
  {
    title: "3D Jewellery Configurator",
    impact: "Production WebGL builder for a US retailer's storefront — thousands of shoppers daily.",
    stack: "Three.js · React · Tauri · Rust",
  },
  {
    title: "Ring Try-On (WebAR)",
    impact: "Browser AR to visualise rings on your hand — gesture-ready prototype.",
    stack: "WebAR · Three.js",
  },
  {
    title: "Receipt AI",
    impact: "OCR pipeline: 1,000+ receipts/mo with automated JSON export at ~95% accuracy.",
    stack: "Node.js · OCR",
  },
];

function wrap(text, max, maxLines = 3) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = (cur + " " + w).trim();
    if (next.length > max) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/…$/, "").slice(0, max - 1) + "…";
    return kept;
  }
  return lines;
}

function projectsDesktop(t) {
  const h = 520;
  const id = "p";
  const cards = projects
    .map((p, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 48 + col * 560;
      const y = 100 + row * 190;
      const lines = wrap(p.impact, 52, 2)
        .map((ln, li) => `<text x="28" y="${78 + li * 24}" fill="${t.muted}" font-size="15">${esc(ln)}</text>`)
        .join("");
      return `
      <g transform="translate(${x},${y})">
        <rect width="540" height="170" rx="20" fill="${t.panel}" stroke="${t.border}"/>
        <rect x="0" y="0" width="6" height="170" rx="3" fill="${t.accent}"/>
        <text x="28" y="44" fill="${t.text}" font-size="22" font-weight="700">${esc(p.title)}</text>
        ${lines}
        <text x="28" y="142" fill="${t.accent}" font-family="${MONO}" font-size="13">${esc(p.stack)}</text>
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
${label(t, 48, 56, "SELECTED WORK")}
<text x="48" y="84" fill="${t.muted}" font-size="16">Production systems across AI agents, WebGL, and OCR</text>
${cards}
</svg>`;
}

function projectsMobile(t) {
  const h = 860;
  const id = "pm";
  const cards = projects
    .map((p, i) => {
      const y = 90 + i * 185;
      const lines = wrap(p.impact, 40, 3)
        .map((ln, li) => `<text x="22" y="${68 + li * 20}" fill="${t.muted}" font-size="13">${esc(ln)}</text>`)
        .join("");
      return `
      <g transform="translate(24,${y})">
        <rect width="432" height="168" rx="16" fill="${t.panel}" stroke="${t.border}"/>
        <rect x="0" y="0" width="4" height="168" rx="2" fill="${t.accent}"/>
        <text x="22" y="36" fill="${t.text}" font-size="17" font-weight="700">${esc(p.title)}</text>
        ${lines}
        <text x="22" y="148" fill="${t.accent}" font-family="${MONO}" font-size="12">${esc(p.stack)}</text>
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
${label(t, 24, 44, "SELECTED WORK")}
<text x="24" y="68" fill="${t.muted}" font-size="13">AI agents · WebGL · OCR</text>
${cards}
</svg>`;
}

/* ---------------- EXPERIENCE ---------------- */
const experience = [
  {
    role: "Full Stack Developer (Independent Contractor)",
    org: "Self-employed · US & Italy clients",
    dates: "Nov 2025 – Present",
    note: "Conversational booking agent, RAG, streaming — web, Telegram, Discord.",
  },
  {
    role: "Full Stack Developer",
    org: "SeePossible",
    dates: "Oct 2024 – Nov 2025",
    note: "3D jewellery configurator, Tauri rewrite, WebAR try-on, CI/CD.",
  },
  {
    role: "Full Stack Developer",
    org: "Avinashi Group of Companies",
    dates: "Nov 2023 – Oct 2024",
    note: "M84 platform, BIM Next, Receipt AI, brand-ambassador tooling.",
  },
  {
    role: "Backend Developer (Node.js)",
    org: "Artoon Solutions Pvt. Ltd.",
    dates: "Jan 2023 – Sep 2023",
    note: "League management APIs — Express, MongoDB, Azure.",
  },
  {
    role: "Full Stack Developer (Freelance)",
    org: "Upwork",
    dates: "2021 – Dec 2022",
    note: "15+ end-to-end e-commerce, SaaS, and internal-tool projects.",
  },
];

function experienceDesktop(t) {
  const h = 620;
  const id = "e";
  const items = experience
    .map((ex, i) => {
      const y = 100 + i * 96;
      return `
      <g transform="translate(80,${y})">
        <circle cx="0" cy="8" r="7" fill="${t.accent}"/>
        <circle cx="0" cy="8" r="12" fill="none" stroke="${t.accent}" stroke-opacity=".35" stroke-width="2"/>
        <text x="36" y="4" fill="${t.text}" font-size="18" font-weight="700">${esc(ex.role)}</text>
        <text x="36" y="28" fill="${t.accent}" font-size="14" font-weight="600">${esc(ex.org)}</text>
        <text x="900" y="4" text-anchor="end" fill="${t.dim}" font-size="13">${esc(ex.dates)}</text>
        <text x="36" y="52" fill="${t.muted}" font-size="14">${esc(ex.note)}</text>
      </g>`;
    })
    .join("");

  const lineH = (experience.length - 1) * 96;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
${label(t, 48, 56, "EXPERIENCE")}
<text x="48" y="84" fill="${t.muted}" font-size="16">Timeline of roles shipping production software</text>
<line x1="80" y1="108" x2="80" y2="${108 + lineH}" stroke="${t.border}" stroke-width="2"/>
${items}
</svg>`;
}

function experienceMobile(t) {
  const h = 980;
  const id = "em";
  const items = experience
    .map((ex, i) => {
      const y = 90 + i * 170;
      const roleLines = wrap(ex.role, 32, 2);
      const roleBlock = roleLines
        .map((ln, li) => `<text x="36" y="${22 + li * 22}" fill="${t.text}" font-size="15" font-weight="700">${esc(ln)}</text>`)
        .join("");
      const afterRole = 22 + roleLines.length * 22 + 8;
      const noteLines = wrap(ex.note, 38, 2)
        .map((ln, li) => `<text x="36" y="${afterRole + 40 + li * 18}" fill="${t.muted}" font-size="13">${esc(ln)}</text>`)
        .join("");
      return `
      <g transform="translate(36,${y})">
        <circle cx="0" cy="14" r="6" fill="${t.accent}"/>
        ${roleBlock}
        <text x="36" y="${afterRole}" fill="${t.accent}" font-size="13" font-weight="600">${esc(ex.org)}</text>
        <text x="36" y="${afterRole + 20}" fill="${t.dim}" font-size="12">${esc(ex.dates)}</text>
        ${noteLines}
      </g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
${label(t, 24, 44, "EXPERIENCE")}
<text x="24" y="68" fill="${t.muted}" font-size="13">Roles shipping production software</text>
<line x1="36" y1="104" x2="36" y2="900" stroke="${t.border}" stroke-width="2"/>
${items}
</svg>`;
}

/* ---------------- TECH STACK ---------------- */
const stackGroups = [
  { name: "Languages", items: ["TypeScript", "JavaScript", "Rust", "SQL"] },
  { name: "Frontend", items: ["React", "Next.js", "Three.js", "Tailwind", "WebAR"] },
  { name: "Backend", items: ["Node.js", "Fastify", "Express", "NestJS", "GraphQL"] },
  { name: "Data", items: ["PostgreSQL", "MongoDB", "Redis", "Supabase", "Prisma"] },
  { name: "AI", items: ["OpenAI", "Anthropic", "RAG", "Tool calling", "Streaming"] },
  { name: "Infra", items: ["Docker", "CI/CD", "Cloudflare", "Azure", "Tauri"] },
];

function chipEl(t, x, y, label) {
  const w = Math.max(56, label.length * 8.2 + 24);
  return `
  <g transform="translate(${x},${y})">
    <rect width="${w}" height="30" rx="8" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
    <text x="${w / 2}" y="20" text-anchor="middle" fill="${t.mode === "dark" ? "#99F6E4" : "#115E59"}" font-family="${MONO}" font-size="12" font-weight="600">${esc(label)}</text>
  </g>`;
}

function stackDesktop(t) {
  const h = 420;
  const id = "s";
  const rows = stackGroups
    .map((g, i) => {
      const y = 100 + i * 48;
      let x = 180;
      const chips = g.items
        .map((item) => {
          const c = chipEl(t, x, y - 18, item);
          x += Math.max(56, item.length * 8.2 + 24) + 10;
          return c;
        })
        .join("");
      return `
      <text x="48" y="${y}" fill="${t.muted}" font-size="15" font-weight="650">${esc(g.name)}</text>
      ${chips}`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
${label(t, 48, 56, "TECH STACK")}
<text x="48" y="82" fill="${t.muted}" font-size="16">Tools I use to ship AI agents, WebGL, and full-stack products</text>
${rows}
</svg>`;
}

function stackMobile(t) {
  const h = 780;
  const id = "sm";
  const rows = stackGroups
    .map((g, i) => {
      const y = 90 + i * 110;
      let x = 24;
      let y2 = 0;
      const chips = g.items
        .map((item) => {
          const w = Math.max(56, item.length * 8.2 + 24);
          if (x + w > 430) {
            x = 24;
            y2 += 38;
          }
          const c = chipEl(t, x, y + 20 + y2, item);
          x += w + 8;
          return c;
        })
        .join("");
      return `
      <text x="24" y="${y}" fill="${t.muted}" font-size="14" font-weight="650">${esc(g.name)}</text>
      ${chips}`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
${label(t, 24, 44, "TECH STACK")}
<text x="24" y="68" fill="${t.muted}" font-size="13">AI agents · WebGL · full-stack</text>
${rows}
</svg>`;
}

/* ---------------- CONNECT ---------------- */
function connectDesktop(t) {
  const h = 300;
  const id = "c";
  const primaryFill = t.accent;
  const primaryText = t.mode === "dark" ? "#042F2E" : "#FFFFFF";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${h}" viewBox="0 0 ${DW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, DW, h, id)}
${label(t, 64, 70, "LET'S CONNECT")}
<text x="64" y="120" fill="${t.text}" font-size="36" font-weight="750">Available for contract work worldwide</text>
<text x="64" y="160" fill="${t.muted}" font-size="17">IST (UTC+5:30) · full CET overlap · 4+ hrs with US Eastern mornings</text>
<g transform="translate(64,196)">
  <rect width="150" height="48" rx="14" fill="${primaryFill}"/>
  <text x="75" y="30" text-anchor="middle" fill="${primaryText}" font-size="16" font-weight="700">Portfolio</text>
</g>
<g transform="translate(230,196)">
  <rect width="140" height="48" rx="14" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
  <text x="70" y="30" text-anchor="middle" fill="${t.text}" font-size="16" font-weight="700">LinkedIn</text>
</g>
<g transform="translate(386,196)">
  <rect width="120" height="48" rx="14" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
  <text x="60" y="30" text-anchor="middle" fill="${t.text}" font-size="16" font-weight="700">Email</text>
</g>
<text x="540" y="226" fill="${t.dim}" font-size="15">sonwanes045@gmail.com</text>
</svg>`;
}

function connectMobile(t) {
  const h = 360;
  const id = "cm";
  const primaryFill = t.accent;
  const primaryText = t.mode === "dark" ? "#042F2E" : "#FFFFFF";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${h}" viewBox="0 0 ${MW} ${h}" font-family="${FONT}">
<style>${baseStyle(t)}</style>
${cardBg(t, MW, h, id)}
${label(t, 28, 48, "LET'S CONNECT")}
<text x="28" y="96" fill="${t.text}" font-size="24" font-weight="750">Available for contract</text>
<text x="28" y="126" fill="${t.text}" font-size="24" font-weight="750">work worldwide</text>
<text x="28" y="164" fill="${t.muted}" font-size="13">IST · CET overlap · US East mornings</text>
<g transform="translate(28,196)">
  <rect width="130" height="44" rx="12" fill="${primaryFill}"/>
  <text x="65" y="28" text-anchor="middle" fill="${primaryText}" font-size="15" font-weight="700">Portfolio</text>
</g>
<g transform="translate(172,196)">
  <rect width="120" height="44" rx="12" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
  <text x="60" y="28" text-anchor="middle" fill="${t.text}" font-size="15" font-weight="700">LinkedIn</text>
</g>
<g transform="translate(306,196)">
  <rect width="100" height="44" rx="12" fill="${t.chipBg}" stroke="${t.chipBorder}"/>
  <text x="50" y="28" text-anchor="middle" fill="${t.text}" font-size="15" font-weight="700">Email</text>
</g>
<text x="28" y="280" fill="${t.dim}" font-size="14">sonwanes045@gmail.com</text>
</svg>`;
}

/* ---------------- GENERATE ALL ---------------- */
const cards = [
  ["hero", heroDesktop, heroMobile],
  ["impact", impactDesktop, impactMobile],
  ["how", howDesktop, howMobile],
  ["projects", projectsDesktop, projectsMobile],
  ["experience", experienceDesktop, experienceMobile],
  ["stack", stackDesktop, stackMobile],
  ["connect", connectDesktop, connectMobile],
];

for (const [name, desk, mob] of cards) {
  for (const [themeName, t] of Object.entries(themes)) {
    write(`${name}-${themeName}`, desk(t));
    write(`${name}-m-${themeName}`, mob(t));
  }
  console.log(`wrote ${name} (4 variants)`);
}

console.log("done —", cards.length * 4, "SVGs");
