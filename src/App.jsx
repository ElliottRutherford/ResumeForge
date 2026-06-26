import { useState, useCallback, useEffect } from "react";

// ── Helpers ───────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2, 8);
const emptyEntry = (fields) =>
  Object.fromEntries([["id", uid()], ...fields.map((f) => [f, ""])]);
const hasContent = (val) => {
  if (!val) return false;
  if (typeof val === "string") return val.trim() !== "";
  if (Array.isArray(val))
    return val.some((item) =>
      Object.entries(item).some(([k, v]) => k !== "id" && v.trim() !== "")
    );
  return false;
};

// ── Icons ─────────────────────────────────────────────────────────────────────

const Icon = ({ d, size = 14, strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const icons = {
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  briefcase: "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2",
  grad: "M22 10v6M2 10l10-5 10 5-10 5z M6 12v5c3 3 9 3 12 0v-5",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  badge: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  heart: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
  plus: "M12 5v14M5 12h14",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6",
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.21 14.9a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  linkedin: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z M2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  github: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
  location: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  sparkles: "M12 3L13.5 8.5L19 10L13.5 11.5L12 17L10.5 11.5L5 10L10.5 8.5Z M5 3L5.75 5.25L8 6L5.75 6.75L5 9L4.25 6.75L2 6L4.25 5.25Z M19 14L19.75 16.25L22 17L19.75 17.75L19 20L18.25 17.75L16 17L18.25 16.25Z",
  palette: "M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z M15 9l-3 3M9 9l3 3",
  check: "M20 6L9 17l-5-5",
  arrowRight: "M5 12h14M12 5l7 7-7 7",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  chevronDown: "M6 9l6 6 6-6",
  info: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 16v-4M12 8h.01",
  zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
};

// ── Themes ────────────────────────────────────────────────────────────────────

const THEMES = {
  classic: {
    name: "Classic",
    accent: "#2563eb",
    nameFont: "'Playfair Display', Georgia, serif",
    borderStyle: "2px solid #0f172a",
    sectionColor: "#2563eb",
    chipBg: "#f1f5f9",
    chipBorder: "#e2e8f0",
  },
  modern: {
    name: "Modern",
    accent: "#7c3aed",
    nameFont: "'Inter', system-ui, sans-serif",
    borderStyle: "3px solid #7c3aed",
    sectionColor: "#7c3aed",
    chipBg: "#f5f3ff",
    chipBorder: "#ddd6fe",
  },
  minimal: {
    name: "Minimal",
    accent: "#374151",
    nameFont: "'Inter', system-ui, sans-serif",
    borderStyle: "1px solid #d1d5db",
    sectionColor: "#6b7280",
    chipBg: "#f9fafb",
    chipBorder: "#e5e7eb",
  },
  bold: {
    name: "Bold",
    accent: "#dc2626",
    nameFont: "'Playfair Display', Georgia, serif",
    borderStyle: "4px solid #dc2626",
    sectionColor: "#dc2626",
    chipBg: "#fef2f2",
    chipBorder: "#fecaca",
  },
};

// ── CSS ───────────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink: #1a1a2e;
    --ink-mid: #3d3d5c;
    --ink-muted: #7c7c9a;
    --rule: #e2e2ed;
    --bg-app: #f0f0f7;
    --bg-panel: #ffffff;
    --accent: #2563eb;
    --accent-light: #eff4ff;
    --accent-hover: #1d4ed8;
    --green: #16a34a;
    --radius: 10px;
    --shadow-card: 0 2px 8px rgba(0,0,0,.07);
    --font-sans: 'Inter', system-ui, sans-serif;
    --font-display: 'Playfair Display', Georgia, serif;
  }

  html, body, #root { height: 100%; }
  body { font-family: var(--font-sans); background: var(--bg-app); color: var(--ink); font-size: 14px; line-height: 1.5; }

  /* ── App Shell ── */
  .app { display: flex; flex-direction: column; min-height: 100vh; }

  /* ── Topbar ── */
  .topbar {
    background: var(--ink);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    height: 56px;
    position: sticky;
    top: 0;
    z-index: 200;
    box-shadow: 0 2px 12px rgba(0,0,0,.2);
  }
  .topbar-brand {
    display: flex; align-items: center; gap: 10px;
    font-family: var(--font-display); font-size: 18px; font-weight: 700; color: #fff;
    cursor: pointer; user-select: none;
  }
  .topbar-nav { display: flex; align-items: center; gap: 8px; }
  .topbar-nav-link {
    background: none; border: none; color: rgba(255,255,255,0.65);
    font-size: 13px; font-weight: 500; cursor: pointer; padding: 6px 12px;
    border-radius: 6px; transition: background 0.15s, color 0.15s; font-family: var(--font-sans);
  }
  .topbar-nav-link:hover { background: rgba(255,255,255,0.1); color: #fff; }
  .topbar-nav-link.active { background: rgba(255,255,255,0.12); color: #fff; }
  .topbar-cta {
    background: var(--accent); color: #fff; border: none; padding: 8px 16px;
    border-radius: 7px; font-size: 13px; font-weight: 600; cursor: pointer;
    transition: background 0.15s; font-family: var(--font-sans); display: flex; align-items: center; gap: 6px;
  }
  .topbar-cta:hover { background: var(--accent-hover); }

  /* ── Landing ── */
  .landing { flex: 1; overflow-y: auto; }

  .hero {
    background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
    padding: 80px 40px 96px;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .hero::before {
    content: '';
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 30% 60%, rgba(37,99,235,0.18) 0%, transparent 60%),
                radial-gradient(ellipse at 70% 30%, rgba(124,58,237,0.15) 0%, transparent 50%);
    pointer-events: none;
  }
  .hero-eyebrow {
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(37,99,235,0.2); border: 1px solid rgba(37,99,235,0.4);
    color: #93c5fd; font-size: 12px; font-weight: 600; letter-spacing: 0.8px;
    text-transform: uppercase; padding: 5px 14px; border-radius: 99px; margin-bottom: 24px;
  }
  .hero h1 {
    font-family: var(--font-display); font-size: clamp(36px, 6vw, 64px);
    font-weight: 700; color: #fff; line-height: 1.1; margin-bottom: 20px;
    letter-spacing: -1px; position: relative;
  }
  .hero h1 span { color: #60a5fa; }
  .hero-sub {
    font-size: 18px; color: rgba(255,255,255,0.65); max-width: 560px; margin: 0 auto 40px;
    line-height: 1.6; position: relative;
  }
  .hero-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; position: relative; }
  .btn-primary {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--accent); color: #fff; border: none;
    padding: 14px 28px; border-radius: 10px; font-size: 15px; font-weight: 600;
    cursor: pointer; transition: background 0.15s, transform 0.1s; font-family: var(--font-sans);
  }
  .btn-primary:hover { background: var(--accent-hover); transform: translateY(-1px); }
  .btn-ghost {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.85); border: 1px solid rgba(255,255,255,0.2);
    padding: 14px 24px; border-radius: 10px; font-size: 15px; font-weight: 500;
    cursor: pointer; transition: background 0.15s; font-family: var(--font-sans);
  }
  .btn-ghost:hover { background: rgba(255,255,255,0.14); }
  .hero-stats {
    display: flex; gap: 32px; justify-content: center; margin-top: 56px;
    flex-wrap: wrap; position: relative;
  }
  .hero-stat { text-align: center; }
  .hero-stat-num { font-family: var(--font-display); font-size: 28px; font-weight: 700; color: #fff; }
  .hero-stat-label { font-size: 12px; color: rgba(255,255,255,0.45); text-transform: uppercase; letter-spacing: 0.6px; }

  /* ── Features ── */
  .section { padding: 80px 40px; }
  .section-inner { max-width: 1100px; margin: 0 auto; }
  .section-eyebrow {
    font-size: 11px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase;
    color: var(--accent); margin-bottom: 12px;
  }
  .section-title { font-family: var(--font-display); font-size: clamp(26px, 4vw, 38px); font-weight: 700; color: var(--ink); margin-bottom: 16px; line-height: 1.2; }
  .section-subtitle { font-size: 16px; color: var(--ink-muted); max-width: 520px; line-height: 1.65; }

  .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-top: 48px; }
  .feature-card {
    background: var(--bg-panel); border: 1px solid var(--rule);
    border-radius: 14px; padding: 28px; box-shadow: var(--shadow-card);
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .feature-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,.1); }
  .feature-icon {
    width: 44px; height: 44px; background: var(--accent-light); border-radius: 10px;
    display: flex; align-items: center; justify-content: center; color: var(--accent); margin-bottom: 16px;
  }
  .feature-card h3 { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 8px; }
  .feature-card p { font-size: 13px; color: var(--ink-muted); line-height: 1.6; }

  /* ── Templates Preview ── */
  .templates-section { background: var(--ink); padding: 80px 40px; }
  .templates-section .section-title { color: #fff; }
  .templates-section .section-eyebrow { color: #60a5fa; }
  .templates-section .section-subtitle { color: rgba(255,255,255,0.55); }
  .templates-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 48px; }
  .template-card {
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px; overflow: hidden; cursor: pointer; transition: border-color 0.2s, transform 0.2s;
  }
  .template-card:hover { border-color: rgba(255,255,255,0.3); transform: translateY(-2px); }
  .template-card.selected { border-color: var(--accent); }
  .template-preview { height: 160px; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .template-mini { background: #fff; width: 100%; height: 100%; border-radius: 4px; padding: 12px; overflow: hidden; }
  .template-mini-name { height: 8px; border-radius: 4px; margin-bottom: 4px; }
  .template-mini-line { height: 4px; background: #e2e8f0; border-radius: 2px; margin-bottom: 3px; }
  .template-mini-line.short { width: 60%; }
  .template-mini-line.med { width: 80%; }
  .template-mini-divider { height: 1px; background: #e2e8f0; margin: 8px 0 6px; }
  .template-mini-section { height: 4px; border-radius: 2px; width: 40%; margin-bottom: 6px; }
  .template-info { padding: 12px 14px; border-top: 1px solid rgba(255,255,255,0.08); }
  .template-info-name { font-size: 13px; font-weight: 600; color: #fff; }
  .template-info-tag { font-size: 11px; color: rgba(255,255,255,0.45); margin-top: 2px; }

  /* ── How it works ── */
  .steps-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 32px; margin-top: 48px; position: relative; }
  .step { text-align: center; }
  .step-num {
    width: 48px; height: 48px; border-radius: 50%; background: var(--accent-light);
    color: var(--accent); font-size: 18px; font-weight: 700;
    display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;
    font-family: var(--font-display);
  }
  .step h3 { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 8px; }
  .step p { font-size: 13px; color: var(--ink-muted); line-height: 1.6; }

  /* ── CTA Banner ── */
  .cta-banner {
    background: linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%);
    padding: 64px 40px; text-align: center;
  }
  .cta-banner h2 { font-family: var(--font-display); font-size: 32px; font-weight: 700; color: #fff; margin-bottom: 12px; }
  .cta-banner p { font-size: 16px; color: rgba(255,255,255,0.75); margin-bottom: 32px; }

  /* ── Builder Layout ── */
  .builder { display: flex; flex-direction: column; flex: 1; }
  .builder-topbar {
    background: var(--bg-panel); border-bottom: 1px solid var(--rule);
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 24px; height: 52px; gap: 16px; flex-wrap: wrap;
  }
  .builder-topbar-left { display: flex; align-items: center; gap: 16px; }
  .builder-topbar-right { display: flex; align-items: center; gap: 10px; }
  .progress-bar-wrap { display: flex; align-items: center; gap: 10px; }
  .progress-bar-track { width: 120px; height: 5px; background: var(--rule); border-radius: 99px; overflow: hidden; }
  .progress-bar-fill { height: 100%; background: var(--green); border-radius: 99px; transition: width 0.4s ease; }
  .progress-label { font-size: 11px; font-weight: 600; color: var(--ink-muted); white-space: nowrap; }

  .theme-picker { display: flex; gap: 6px; align-items: center; }
  .theme-dot {
    width: 20px; height: 20px; border-radius: 50%; cursor: pointer;
    border: 2px solid transparent; transition: transform 0.15s, border-color 0.15s;
  }
  .theme-dot:hover { transform: scale(1.15); }
  .theme-dot.selected { border-color: var(--ink); transform: scale(1.1); }

  .main-layout { display: grid; grid-template-columns: 420px 1fr; flex: 1; min-height: 0; }

  /* ── Editor ── */
  .editor {
    background: var(--bg-panel); border-right: 1px solid var(--rule);
    overflow-y: auto; padding: 24px 20px 64px;
    display: flex; flex-direction: column; gap: 16px;
  }
  .editor::-webkit-scrollbar { width: 5px; }
  .editor::-webkit-scrollbar-thumb { background: var(--rule); border-radius: 4px; }
  .editor-header { padding-bottom: 4px; }
  .editor-header h2 { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 3px; }
  .editor-header p { font-size: 12px; color: var(--ink-muted); }

  /* ── Cards ── */
  .card { border: 1px solid var(--rule); border-radius: var(--radius); overflow: hidden; background: var(--bg-panel); box-shadow: var(--shadow-card); transition: border-color 0.2s; }
  .card.active { border-color: #bfdbfe; }
  .card-header { display: flex; align-items: center; justify-content: space-between; padding: 11px 14px; background: #fafafa; border-bottom: 1px solid var(--rule); }
  .card.active .card-header { background: var(--accent-light); border-bottom-color: #bfdbfe; }
  .card-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--ink-mid); }
  .card.active .card-title { color: var(--accent); }
  .card-badge { font-size: 10px; font-weight: 500; color: var(--ink-muted); background: var(--rule); padding: 2px 7px; border-radius: 99px; text-transform: uppercase; letter-spacing: 0.5px; }
  .card.active .card-badge { background: #bfdbfe; color: var(--accent); }
  .card-body { padding: 14px; display: flex; flex-direction: column; gap: 12px; }

  /* ── Form ── */
  .field-row { display: grid; gap: 10px; }
  .field-row.two-col { grid-template-columns: 1fr 1fr; }
  .field { display: flex; flex-direction: column; gap: 4px; }
  label { font-size: 11px; font-weight: 600; color: var(--ink-muted); text-transform: uppercase; letter-spacing: 0.5px; }
  input[type="text"], input[type="email"], input[type="tel"], input[type="url"], textarea {
    font-family: var(--font-sans); font-size: 13px; color: var(--ink); background: #fff;
    border: 1px solid var(--rule); border-radius: 6px; padding: 8px 10px;
    outline: none; transition: border-color 0.15s, box-shadow 0.15s; width: 100%;
  }
  input:focus, textarea:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
  textarea { resize: vertical; min-height: 72px; }

  /* ── AI Assist ── */
  .ai-assist-wrap { position: relative; }
  .ai-assist-btn {
    position: absolute; right: 8px; bottom: 8px;
    background: linear-gradient(135deg, #2563eb, #7c3aed);
    color: #fff; border: none; border-radius: 5px;
    padding: 4px 9px; font-size: 11px; font-weight: 600;
    cursor: pointer; display: flex; align-items: center; gap: 4px;
    font-family: var(--font-sans); opacity: 0.85; transition: opacity 0.15s;
  }
  .ai-assist-btn:hover { opacity: 1; }
  .ai-assist-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .ai-assist-wrap textarea { padding-bottom: 36px; }

  /* ── Entry cards ── */
  .entry-list { display: flex; flex-direction: column; gap: 10px; }
  .entry-card { border: 1px solid var(--rule); border-radius: 8px; padding: 12px; background: #fafafa; display: flex; flex-direction: column; gap: 10px; }
  .entry-card-actions { display: flex; justify-content: flex-end; }
  .btn-remove { background: none; border: none; color: var(--ink-muted); cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 5px; transition: background 0.15s, color 0.15s; font-family: var(--font-sans); }
  .btn-remove:hover { background: #fee2e2; color: #dc2626; }
  .btn-add { background: none; border: 1px dashed var(--accent); color: var(--accent); cursor: pointer; font-size: 12px; font-weight: 500; padding: 7px 12px; border-radius: 6px; display: flex; align-items: center; justify-content: center; gap: 5px; transition: background 0.15s; width: 100%; font-family: var(--font-sans); }
  .btn-add:hover { background: var(--accent-light); }

  /* ── Preview Panel ── */
  .preview-panel { overflow-y: auto; background: var(--bg-app); padding: 28px 28px 48px; display: flex; flex-direction: column; align-items: center; gap: 20px; }
  .preview-panel::-webkit-scrollbar { width: 6px; }
  .preview-panel::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
  .preview-toolbar { display: flex; align-items: center; justify-content: space-between; width: 100%; max-width: 760px; }
  .preview-toolbar-label { font-size: 12px; font-weight: 600; letter-spacing: 0.6px; text-transform: uppercase; color: var(--ink-muted); }
  .btn-download { display: flex; align-items: center; gap: 7px; background: var(--green); color: #fff; border: none; border-radius: 7px; padding: 9px 18px; font-size: 13px; font-weight: 600; cursor: pointer; transition: background 0.15s, transform 0.1s; font-family: var(--font-sans); }
  .btn-download:hover { background: #15803d; }
  .btn-download:active { transform: scale(0.97); }
  .btn-download:disabled { background: #9ca3af; cursor: not-allowed; }

  /* ── Resume Doc ── */
  .resume-doc { background: #fff; width: 100%; max-width: 760px; min-height: 900px; box-shadow: 0 4px 24px rgba(0,0,0,.12); border-radius: 3px; padding: 52px 60px; font-family: var(--font-sans); color: #1a1a1a; }
  .resume-name { font-size: 34px; font-weight: 700; color: #0f172a; letter-spacing: -0.5px; margin-bottom: 4px; line-height: 1.1; }
  .resume-title { font-size: 14px; font-weight: 400; color: #64748b; margin-bottom: 14px; }
  .resume-contact { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 12px; color: #475569; padding-bottom: 16px; }
  .resume-contact-item { display: flex; align-items: center; gap: 5px; }
  .resume-contact a { color: #2563eb; text-decoration: none; }
  .resume-section { margin-top: 20px; }
  .resume-section-title { font-size: 10px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; padding-bottom: 5px; margin-bottom: 12px; }
  .resume-entry { margin-bottom: 14px; }
  .resume-entry:last-child { margin-bottom: 0; }
  .resume-entry-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .resume-entry-title { font-size: 13px; font-weight: 600; color: #0f172a; }
  .resume-entry-sub { font-size: 12px; color: #475569; font-style: italic; }
  .resume-entry-date { font-size: 11px; color: #94a3b8; white-space: nowrap; flex-shrink: 0; }
  .resume-entry-body { font-size: 12px; color: #334155; margin-top: 4px; line-height: 1.6; white-space: pre-wrap; }
  .resume-skills-grid { display: flex; flex-wrap: wrap; gap: 6px; }
  .resume-skill-chip { font-size: 11px; padding: 3px 10px; border-radius: 99px; }
  .resume-lang-row { display: flex; align-items: baseline; gap: 6px; font-size: 12px; margin-bottom: 5px; }
  .resume-lang-name { font-weight: 600; color: #0f172a; }
  .resume-lang-level { color: #64748b; }
  .resume-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 400px; color: #94a3b8; text-align: center; }
  .resume-empty p { font-size: 14px; }
  .resume-empty small { font-size: 12px; }

  /* ── Footer ── */
  .footer { background: var(--ink); color: rgba(255,255,255,0.45); padding: 20px 28px; display: flex; align-items: center; justify-content: space-between; font-size: 12px; gap: 16px; flex-wrap: wrap; }
  .footer a { color: rgba(255,255,255,0.55); text-decoration: none; display: inline-flex; align-items: center; gap: 5px; transition: color 0.15s; }
  .footer a:hover { color: rgba(255,255,255,0.9); }
  .footer-links { display: flex; gap: 18px; align-items: center; }

  /* ── Mobile ── */
  @media (max-width: 768px) {
    .hero { padding: 56px 20px 72px; }
    .section { padding: 56px 20px; }
    .topbar { padding: 0 16px; }
    .topbar-nav { display: none; }
    .main-layout { grid-template-columns: 1fr; }
    .preview-panel { display: none; }
    .editor { padding: 16px 14px 48px; }
    .builder-topbar { padding: 0 14px; }
    .hero-stats { gap: 20px; }
    .templates-section { padding: 56px 20px; }
    .footer { padding: 16px 20px; }
  }

  @media print {
    .topbar, .editor, .builder-topbar, .preview-toolbar, .footer, .landing { display: none !important; }
    .main-layout { grid-template-columns: 1fr; }
    .preview-panel { padding: 0; background: #fff; }
    .resume-doc { box-shadow: none; border-radius: 0; max-width: 100%; padding: 24px 32px; }
  }
`;

// ── Components ────────────────────────────────────────────────────────────────

function Field({ label, name, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" />
    </div>
  );
}

function TextareaField({ label, name, value, onChange, placeholder = "", aiContext = null }) {
  const [loading, setLoading] = useState(false);

  const handleAI = async () => {
    if (!aiContext) return;
    setLoading(true);
    try {
      const prompt = aiContext.type === "job"
        ? `Write a concise, professional 2-3 sentence resume description for a ${aiContext.title || "professional"} at ${aiContext.company || "a company"}. Focus on impact and achievements. Use past tense for past roles. Return only the description text, no quotes.`
        : aiContext.type === "volunteer"
        ? `Write a brief 1-2 sentence resume description for a volunteer role as ${aiContext.role || "volunteer"} at ${aiContext.org || "an organization"}. Return only the description text, no quotes.`
        : `Improve this resume description to be more impactful and professional: "${value}". Return only the improved text, no quotes.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map((b) => b.text || "").join("").trim();
      if (text) onChange(text);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {aiContext ? (
        <div className="ai-assist-wrap">
          <textarea id={name} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
          <button className="ai-assist-btn" onClick={handleAI} disabled={loading} title="Generate with AI">
            <Icon d={icons.sparkles} size={11} />
            {loading ? "Writing…" : "AI Write"}
          </button>
        </div>
      ) : (
        <textarea id={name} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

function SectionCard({ title, icon, active, badge, children }) {
  return (
    <div className={`card${active ? " active" : ""}`}>
      <div className="card-header">
        <span className="card-title"><Icon d={icons[icon]} /> {title}</span>
        <span className="card-badge">{badge}</span>
      </div>
      <div className="card-body">{children}</div>
    </div>
  );
}

function EntryEditor({ entries, onChange, fields, addLabel, aiContextFn }) {
  const update = (id, key, val) => onChange(entries.map((e) => (e.id === id ? { ...e, [key]: val } : e)));
  const remove = (id) => onChange(entries.filter((e) => e.id !== id));
  const add = () => onChange([...entries, emptyEntry(fields.map((f) => f.key))]);

  return (
    <div className="entry-list">
      {entries.map((entry) => (
        <div key={entry.id} className="entry-card">
          <div className="field-row two-col">
            {fields.slice(0, 2).map((f) => (
              <div key={f.key} className="field">
                <label>{f.label}</label>
                <input type="text" value={entry[f.key]} onChange={(e) => update(entry.id, f.key, e.target.value)} placeholder={f.placeholder || ""} />
              </div>
            ))}
          </div>
          {fields.slice(2, 4).length > 0 && (
            <div className="field-row two-col">
              {fields.slice(2, 4).map((f) => (
                <div key={f.key} className="field">
                  <label>{f.label}</label>
                  <input type="text" value={entry[f.key]} onChange={(e) => update(entry.id, f.key, e.target.value)} placeholder={f.placeholder || ""} />
                </div>
              ))}
            </div>
          )}
          {fields.slice(4).map((f) => (
            <div key={f.key} className="field">
              <label>{f.label}</label>
              {f.textarea ? (
                <TextareaField
                  label=""
                  name={`${entry.id}-${f.key}`}
                  value={entry[f.key]}
                  onChange={(v) => update(entry.id, f.key, v)}
                  placeholder={f.placeholder || ""}
                  aiContext={aiContextFn ? aiContextFn(entry) : null}
                />
              ) : (
                <input type="text" value={entry[f.key]} onChange={(e) => update(entry.id, f.key, e.target.value)} placeholder={f.placeholder || ""} />
              )}
            </div>
          ))}
          <div className="entry-card-actions">
            <button className="btn-remove" onClick={() => remove(entry.id)}><Icon d={icons.trash} size={12} /> Remove</button>
          </div>
        </div>
      ))}
      <button className="btn-add" onClick={add}><Icon d={icons.plus} size={13} /> {addLabel}</button>
    </div>
  );
}

// ── Resume Preview ────────────────────────────────────────────────────────────

function ResumePreview({ data, theme }) {
  const { contact, work, education, skills, certifications, volunteer, languages } = data;
  const t = THEMES[theme];

  const hasAny = contact.name || contact.email || contact.phone || hasContent(work) || hasContent(education) || skills.trim() || hasContent(certifications) || hasContent(volunteer) || hasContent(languages);

  if (!hasAny) {
    return (
      <div className="resume-doc">
        <div className="resume-empty">
          <Icon d={icons.doc} size={48} />
          <p>Your resume will appear here</p>
          <small>Start filling in the form on the left</small>
        </div>
      </div>
    );
  }

  const skillList = skills.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  const langEntries = languages.filter((l) => l.language.trim());

  const fmt = (entry, titleKey, subKey, orgKey, dateKey) => {
    const title = entry[titleKey], sub = entry[subKey], org = entry[orgKey], date = entry[dateKey];
    if (!title && !sub && !org) return null;
    return (
      <div key={entry.id} className="resume-entry">
        <div className="resume-entry-header">
          <div>
            <div className="resume-entry-title">{title || sub || org}</div>
            {sub && title && <div className="resume-entry-sub">{sub}{org ? ` · ${org}` : ""}</div>}
            {org && !sub && <div className="resume-entry-sub">{org}</div>}
          </div>
          {date && <div className="resume-entry-date">{date}</div>}
        </div>
        {entry.description && <div className="resume-entry-body">{entry.description}</div>}
      </div>
    );
  };

  return (
    <div className="resume-doc" id="resume-preview">
      {contact.name && <div className="resume-name" style={{ fontFamily: t.nameFont }}>{contact.name}</div>}
      {contact.title && <div className="resume-title">{contact.title}</div>}
      <div className="resume-contact" style={{ borderBottom: t.borderStyle, paddingBottom: "16px", marginBottom: "2px" }}>
        {contact.email && <span className="resume-contact-item"><Icon d={icons.mail} size={12} /><a href={`mailto:${contact.email}`}>{contact.email}</a></span>}
        {contact.phone && <span className="resume-contact-item"><Icon d={icons.phone} size={12} />{contact.phone}</span>}
        {contact.location && <span className="resume-contact-item"><Icon d={icons.location} size={12} />{contact.location}</span>}
        {contact.website && <span className="resume-contact-item"><Icon d={icons.link} size={12} /><a href={contact.website} target="_blank" rel="noreferrer">{contact.website}</a></span>}
        {contact.linkedin && <span className="resume-contact-item"><Icon d={icons.linkedin} size={12} /><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></span>}
      </div>

      {hasContent(work) && (
        <div className="resume-section">
          <div className="resume-section-title" style={{ color: t.sectionColor, borderBottom: `1px solid #e2e8f0` }}>Work Experience</div>
          {work.map((e) => fmt(e, "title", "company", "location", "dates"))}
        </div>
      )}
      {hasContent(education) && (
        <div className="resume-section">
          <div className="resume-section-title" style={{ color: t.sectionColor, borderBottom: `1px solid #e2e8f0` }}>Education</div>
          {education.map((e) => fmt(e, "degree", "school", "location", "dates"))}
        </div>
      )}
      {skillList.length > 0 && (
        <div className="resume-section">
          <div className="resume-section-title" style={{ color: t.sectionColor, borderBottom: `1px solid #e2e8f0` }}>Skills</div>
          <div className="resume-skills-grid">
            {skillList.map((s, i) => (
              <span key={i} className="resume-skill-chip" style={{ background: t.chipBg, border: `1px solid ${t.chipBorder}`, color: "#334155" }}>{s}</span>
            ))}
          </div>
        </div>
      )}
      {hasContent(certifications) && (
        <div className="resume-section">
          <div className="resume-section-title" style={{ color: t.sectionColor, borderBottom: `1px solid #e2e8f0` }}>Certifications</div>
          {certifications.map((e) => fmt(e, "name", "issuer", "credentialId", "dates"))}
        </div>
      )}
      {hasContent(volunteer) && (
        <div className="resume-section">
          <div className="resume-section-title" style={{ color: t.sectionColor, borderBottom: `1px solid #e2e8f0` }}>Volunteer Work</div>
          {volunteer.map((e) => fmt(e, "role", "organization", "location", "dates"))}
        </div>
      )}
      {langEntries.length > 0 && (
        <div className="resume-section">
          <div className="resume-section-title" style={{ color: t.sectionColor, borderBottom: `1px solid #e2e8f0` }}>Languages</div>
          {langEntries.map((l) => (
            <div key={l.id} className="resume-lang-row">
              <span className="resume-lang-name">{l.language}</span>
              {l.proficiency && <span className="resume-lang-level">— {l.proficiency}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Field configs ─────────────────────────────────────────────────────────────

const workFields = [
  { key: "title", label: "Job Title", placeholder: "Software Engineer" },
  { key: "company", label: "Company", placeholder: "Acme Corp" },
  { key: "location", label: "Location", placeholder: "Remote / City, State" },
  { key: "dates", label: "Dates", placeholder: "Jan 2021 – Present" },
  { key: "description", label: "Description", placeholder: "Key responsibilities and achievements…", textarea: true },
];
const educationFields = [
  { key: "degree", label: "Degree / Field", placeholder: "B.S. Computer Science" },
  { key: "school", label: "School", placeholder: "State University" },
  { key: "location", label: "Location", placeholder: "City, State" },
  { key: "dates", label: "Dates", placeholder: "2017 – 2021" },
  { key: "description", label: "Notes (optional)", placeholder: "GPA, honors, activities…", textarea: true },
];
const certFields = [
  { key: "name", label: "Certification Name", placeholder: "AWS Solutions Architect" },
  { key: "issuer", label: "Issuing Organization", placeholder: "Amazon Web Services" },
  { key: "credentialId", label: "Credential ID", placeholder: "Optional" },
  { key: "dates", label: "Date / Expiry", placeholder: "2023 · Expires 2026" },
];
const volunteerFields = [
  { key: "role", label: "Role", placeholder: "Volunteer Coordinator" },
  { key: "organization", label: "Organization", placeholder: "Local Shelter" },
  { key: "location", label: "Location", placeholder: "City, State" },
  { key: "dates", label: "Dates", placeholder: "2019 – Present" },
  { key: "description", label: "Description", placeholder: "What you did and impact made…", textarea: true },
];
const langFields = [
  { key: "language", label: "Language", placeholder: "Spanish" },
  { key: "proficiency", label: "Proficiency", placeholder: "Fluent / Native / B2" },
];

// ── Landing Page ──────────────────────────────────────────────────────────────

function LandingPage({ onStart, selectedTheme, setSelectedTheme }) {
  const themeEntries = Object.entries(THEMES);

  const features = [
    { icon: "zap", title: "Live preview", desc: "Every keystroke updates your resume instantly. No saving, no waiting — just type and watch it take shape." },
    { icon: "sparkles", title: "AI writing assistant", desc: "Stuck on describing your work? Click AI Write on any description field and get a professional draft in seconds." },
    { icon: "palette", title: "4 design themes", desc: "Classic, Modern, Minimal, or Bold — pick a style that matches you and switch at any time." },
    { icon: "download", title: "Print-to-PDF export", desc: "Download a clean, print-ready PDF with one click. No watermarks, no account required." },
    { icon: "doc", title: "7 resume sections", desc: "Contact, work, education, skills, certifications, volunteer work, and languages — everything you need." },
    { icon: "check", title: "Free, always", desc: "No subscription. No sign-up. No ads. Your data never leaves your browser." },
  ];

  const steps = [
    { n: 1, title: "Pick a theme", desc: "Choose from four professionally designed layouts that fit your style and industry." },
    { n: 2, title: "Fill in your info", desc: "Work through each section at your own pace. The live preview updates as you type." },
    { n: 3, title: "Polish with AI", desc: "Use the AI Write button on any description to generate compelling, results-focused copy." },
    { n: 4, title: "Download your PDF", desc: "Hit Download PDF and you'll get a print-ready document — ready to send to employers." },
  ];

  return (
    <div className="landing">
      {/* Hero */}
      <div className="hero">
        <div className="hero-eyebrow"><Icon d={icons.sparkles} size={12} /> Free Resume Builder</div>
        <h1>Your resume, <span>crafted to impress</span></h1>
        <p className="hero-sub">Build a polished, professional resume in minutes — with a live preview, AI writing assistance, and one-click PDF export.</p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={onStart}>
            Build my resume <Icon d={icons.arrowRight} size={16} />
          </button>
          <button className="btn-ghost" onClick={onStart}>
            <Icon d={icons.eye} size={16} /> See an example
          </button>
        </div>
        <div className="hero-stats">
          {[["Free", "forever"], ["No sign-up", "required"], ["PDF", "export"], ["AI-powered", "writing"]].map(([n, l]) => (
            <div key={n} className="hero-stat">
              <div className="hero-stat-num">{n}</div>
              <div className="hero-stat-label">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="section" style={{ background: "#fff" }}>
        <div className="section-inner">
          <div className="section-eyebrow">Everything you need</div>
          <div className="section-title">Built for job seekers,<br />not designers</div>
          <p className="section-subtitle">No intimidating blank pages. No complicated formatting. Just a smart editor that handles the design while you focus on the content.</p>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon"><Icon d={icons[f.icon]} size={20} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Templates */}
      <div className="templates-section">
        <div className="section-inner">
          <div className="section-eyebrow">Design themes</div>
          <div className="section-title">Four styles, one click to switch</div>
          <p className="section-subtitle">Pick a theme that matches your field. Creative? Try Bold. Finance or law? Classic is your friend.</p>
          <div className="templates-grid">
            {themeEntries.map(([key, t]) => (
              <div key={key} className={`template-card${selectedTheme === key ? " selected" : ""}`} onClick={() => setSelectedTheme(key)}>
                <div className="template-preview">
                  <div className="template-mini">
                    <div className="template-mini-name" style={{ background: t.sectionColor, width: "70%", height: 9, borderRadius: 4 }} />
                    <div className="template-mini-line short" />
                    <div style={{ height: 1, background: t.accent, marginBottom: 6, marginTop: 6 }} />
                    <div className="template-mini-section" style={{ background: t.sectionColor }} />
                    <div className="template-mini-line med" />
                    <div className="template-mini-line short" />
                    <div className="template-mini-divider" />
                    <div className="template-mini-section" style={{ background: t.sectionColor }} />
                    <div className="template-mini-line" />
                    <div className="template-mini-line short" />
                  </div>
                </div>
                <div className="template-info">
                  <div className="template-info-name">{t.name} {selectedTheme === key ? "✓" : ""}</div>
                  <div className="template-info-tag">{key === "classic" ? "Timeless, safe for any industry" : key === "modern" ? "Creative & contemporary" : key === "minimal" ? "Clean, distraction-free" : "High-impact, confident"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="section">
        <div className="section-inner">
          <div className="section-eyebrow">How it works</div>
          <div className="section-title">Four steps to a great resume</div>
          <div className="steps-grid">
            {steps.map((s) => (
              <div key={s.n} className="step">
                <div className="step-num">{s.n}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="cta-banner">
        <h2>Ready to land the interview?</h2>
        <p>It takes less than 10 minutes to build a resume you'll be proud to send.</p>
        <button className="btn-primary" style={{ margin: "0 auto", fontSize: 16, padding: "16px 36px" }} onClick={onStart}>
          Start building — it's free <Icon d={icons.arrowRight} size={16} />
        </button>
      </div>
    </div>
  );
}

// ── Builder ───────────────────────────────────────────────────────────────────

function Builder({ theme, setTheme }) {
  const [contact, setContact] = useState({ name: "", title: "", email: "", phone: "", location: "", website: "", linkedin: "" });
  const [work, setWork] = useState([emptyEntry(workFields.map((f) => f.key))]);
  const [education, setEducation] = useState([emptyEntry(educationFields.map((f) => f.key))]);
  const [skills, setSkills] = useState("");
  const [certifications, setCertifications] = useState([emptyEntry(certFields.map((f) => f.key))]);
  const [volunteer, setVolunteer] = useState([emptyEntry(volunteerFields.map((f) => f.key))]);
  const [languages, setLanguages] = useState([emptyEntry(langFields.map((f) => f.key))]);
  const [downloading, setDownloading] = useState(false);

  const data = { contact, work, education, skills, certifications, volunteer, languages };

  const isActive = {
    contact: Object.values(contact).some((v) => v.trim()),
    work: hasContent(work),
    education: hasContent(education),
    skills: skills.trim() !== "",
    certifications: hasContent(certifications),
    volunteer: hasContent(volunteer),
    languages: hasContent(languages),
  };

  const activeCount = Object.values(isActive).filter(Boolean).length;
  const progressPct = Math.round((activeCount / 7) * 100);
  const badge = (active, label) => active ? "Active" : label;

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      const win = window.open("", "_blank", "width=900,height=1200");
      if (!win) { alert("Allow pop-ups to download your resume as PDF."); setDownloading(false); return; }
      const docEl = document.getElementById("resume-preview");
      if (!docEl) { win.close(); setDownloading(false); return; }
      const t = THEMES[theme];
      win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Resume</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Inter',system-ui,sans-serif;color:#1a1a1a;background:#fff;padding:44px 52px;font-size:12px;line-height:1.5;}
.resume-name{font-family:${t.nameFont};font-size:30px;font-weight:700;color:#0f172a;letter-spacing:-0.5px;margin-bottom:3px;line-height:1.1;}
.resume-title{font-size:13px;color:#64748b;margin-bottom:12px;}
.resume-contact{display:flex;flex-wrap:wrap;gap:5px 16px;font-size:11px;color:#475569;padding-bottom:14px;border-bottom:${t.borderStyle};}
.resume-contact a{color:${t.accent};text-decoration:none;}
.resume-contact-item{display:flex;align-items:center;gap:4px;}
.resume-section{margin-top:18px;}
.resume-section-title{font-size:9px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${t.sectionColor};border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:10px;}
.resume-entry{margin-bottom:12px;}
.resume-entry:last-child{margin-bottom:0;}
.resume-entry-header{display:flex;justify-content:space-between;align-items:flex-start;gap:6px;}
.resume-entry-title{font-size:12px;font-weight:600;color:#0f172a;}
.resume-entry-sub{font-size:11px;color:#475569;font-style:italic;}
.resume-entry-date{font-size:10px;color:#94a3b8;white-space:nowrap;}
.resume-entry-body{font-size:11px;color:#334155;margin-top:3px;line-height:1.6;white-space:pre-wrap;}
.resume-skills-grid{display:flex;flex-wrap:wrap;gap:5px;}
.resume-skill-chip{font-size:10px;background:${t.chipBg};color:#334155;border:1px solid ${t.chipBorder};padding:2px 9px;border-radius:99px;}
.resume-lang-row{display:flex;align-items:baseline;gap:5px;font-size:11px;margin-bottom:4px;}
.resume-lang-name{font-weight:600;color:#0f172a;}
.resume-lang-level{color:#64748b;}
svg{display:inline-block;vertical-align:middle;}
@page{margin:0.5in;}
</style></head><body>${docEl.outerHTML}</body></html>`);
      win.document.close();
      win.onload = () => { setTimeout(() => { win.print(); win.close(); setDownloading(false); }, 600); };
    } catch (e) { setDownloading(false); }
  }, [theme]);

  const themeColors = { classic: "#2563eb", modern: "#7c3aed", minimal: "#374151", bold: "#dc2626" };

  return (
    <div className="builder">
      {/* Builder toolbar */}
      <div className="builder-topbar">
        <div className="builder-topbar-left">
          <div className="progress-bar-wrap">
            <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${progressPct}%` }} /></div>
            <span className="progress-label">{activeCount}/7 sections</span>
          </div>
        </div>
        <div className="builder-topbar-right">
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginRight: 4 }}>Theme</span>
          <div className="theme-picker">
            {Object.entries(themeColors).map(([k, c]) => (
              <div key={k} className={`theme-dot${theme === k ? " selected" : ""}`} style={{ background: c }} onClick={() => setTheme(k)} title={THEMES[k].name} />
            ))}
          </div>
        </div>
      </div>

      <div className="main-layout">
        {/* Editor */}
        <aside className="editor">
          <div className="editor-header">
            <h2>Build your resume</h2>
            <p>Sections appear in the preview as you fill them in.</p>
          </div>

          <SectionCard title="Contact Information" icon="user" active={isActive.contact} badge={badge(isActive.contact, "Required")}>
            <div className="field-row"><Field label="Full Name" name="name" value={contact.name} onChange={(v) => setContact({ ...contact, name: v })} placeholder="Jane Smith" /></div>
            <div className="field-row"><Field label="Professional Title" name="ptitle" value={contact.title} onChange={(v) => setContact({ ...contact, title: v })} placeholder="Senior Product Designer" /></div>
            <div className="field-row two-col">
              <Field label="Email" name="email" type="email" value={contact.email} onChange={(v) => setContact({ ...contact, email: v })} placeholder="jane@email.com" />
              <Field label="Phone" name="phone" type="tel" value={contact.phone} onChange={(v) => setContact({ ...contact, phone: v })} placeholder="(555) 000-0000" />
            </div>
            <div className="field-row two-col">
              <Field label="Location" name="location" value={contact.location} onChange={(v) => setContact({ ...contact, location: v })} placeholder="Austin, TX" />
              <Field label="Website" name="website" type="url" value={contact.website} onChange={(v) => setContact({ ...contact, website: v })} placeholder="https://yoursite.com" />
            </div>
            <div className="field-row"><Field label="LinkedIn URL" name="linkedin" type="url" value={contact.linkedin} onChange={(v) => setContact({ ...contact, linkedin: v })} placeholder="https://linkedin.com/in/…" /></div>
          </SectionCard>

          <SectionCard title="Work Experience" icon="briefcase" active={isActive.work} badge={badge(isActive.work, "Optional")}>
            <EntryEditor entries={work} onChange={setWork} fields={workFields} addLabel="Add position"
              aiContextFn={(entry) => ({ type: "job", title: entry.title, company: entry.company })} />
          </SectionCard>

          <SectionCard title="Education" icon="grad" active={isActive.education} badge={badge(isActive.education, "Optional")}>
            <EntryEditor entries={education} onChange={setEducation} fields={educationFields} addLabel="Add education" />
          </SectionCard>

          <SectionCard title="Skills" icon="star" active={isActive.skills} badge={badge(isActive.skills, "Optional")}>
            <TextareaField label="Skills (comma or line separated)" name="skills" value={skills} onChange={setSkills} placeholder="JavaScript, React, Figma, SQL, Project Management…" />
          </SectionCard>

          <SectionCard title="Certifications" icon="badge" active={isActive.certifications} badge={badge(isActive.certifications, "Optional")}>
            <EntryEditor entries={certifications} onChange={setCertifications} fields={certFields} addLabel="Add certification" />
          </SectionCard>

          <SectionCard title="Volunteer Work" icon="heart" active={isActive.volunteer} badge={badge(isActive.volunteer, "Optional")}>
            <EntryEditor entries={volunteer} onChange={setVolunteer} fields={volunteerFields} addLabel="Add volunteer role"
              aiContextFn={(entry) => ({ type: "volunteer", role: entry.role, org: entry.organization })} />
          </SectionCard>

          <SectionCard title="Languages" icon="globe" active={isActive.languages} badge={badge(isActive.languages, "Optional")}>
            <EntryEditor entries={languages} onChange={setLanguages} fields={langFields} addLabel="Add language" />
          </SectionCard>
        </aside>

        {/* Preview */}
        <section className="preview-panel">
          <div className="preview-toolbar">
            <span className="preview-toolbar-label">Live Preview</span>
            <button className="btn-download" onClick={handleDownload} disabled={downloading || !Object.values(isActive).some(Boolean)}>
              <Icon d={icons.download} size={14} />
              {downloading ? "Opening…" : "Download PDF"}
            </button>
          </div>
          <ResumePreview data={data} theme={theme} />
        </section>
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState("landing"); // "landing" | "builder"
  const [theme, setTheme] = useState("classic");

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-brand" onClick={() => setPage("landing")}>
            <Icon d={icons.doc} size={20} />
            ResuméForge
          </div>
          <nav className="topbar-nav">
            <button className={`topbar-nav-link${page === "landing" ? " active" : ""}`} onClick={() => setPage("landing")}>Home</button>
            <button className={`topbar-nav-link${page === "builder" ? " active" : ""}`} onClick={() => setPage("builder")}>Builder</button>
          </nav>
          <button className="topbar-cta" onClick={() => setPage("builder")}>
            <Icon d={icons.doc} size={14} /> Start building
          </button>
        </header>

        {/* Page content */}
        {page === "landing" ? (
          <LandingPage onStart={() => setPage("builder")} selectedTheme={theme} setSelectedTheme={setTheme} />
        ) : (
          <Builder theme={theme} setTheme={setTheme} />
        )}

        {/* Footer */}
        <footer className="footer">
          <span>© {new Date().getFullYear()} Elliott Rutherford · All rights reserved</span>
          <div className="footer-links">
            <a href="https://www.linkedin.com/in/elliott-rutherford/" aria-label="LinkedIn"><Icon d={icons.linkedin} size={14} />LinkedIn</a>
            <a href="https://github.com/ElliottRutherford" aria-label="GitHub"><Icon d={icons.github} size={14} />GitHub</a>
          </div>
        </footer>
      </div>
    </>
  );
}