/**
 * Prototipo de diseño. La implementación en la app está en:
 * apps/web/src/components/mobile/ (p. ej. mobile-projects-app.tsx, opencut-mobile.css)
 */
import { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --bg: #0a0a0a;
    --surface: #111111;
    --surface2: #1a1a1a;
    --surface3: #222222;
    --border: #2a2a2a;
    --accent: #e8ff47;
    --accent2: #ff4757;
    --accent3: #47c4ff;
    --text: #f0f0f0;
    --text2: #888;
    --text3: #444;
    --font: 'Syne', sans-serif;
    --mono: 'DM Mono', monospace;
  }

  .app {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font);
    width: 390px;
    height: 844px;
    margin: 0 auto;
    border-radius: 44px;
    overflow: hidden;
    position: relative;
    display: flex;
    flex-direction: column;
    box-shadow: 0 40px 120px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,255,255,0.06);
  }

  /* NOTCH */
  .notch {
    position: absolute;
    top: 0; left: 50%;
    transform: translateX(-50%);
    width: 120px; height: 34px;
    background: #000;
    border-radius: 0 0 20px 20px;
    z-index: 100;
  }

  /* STATUS BAR */
  .status-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 28px 8px;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--text2);
    flex-shrink: 0;
    position: relative;
    z-index: 10;
  }

  /* SCREEN */
  .screen {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    animation: fadeIn 0.25s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* NAV BAR */
  .nav-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 20px 10px;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .nav-logo {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .logo-mark {
    width: 28px; height: 28px;
    background: var(--accent);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 800; color: #000;
  }

  .logo-text {
    font-size: 16px; font-weight: 800; letter-spacing: -0.5px;
  }

  .logo-text span { color: var(--accent); }

  .nav-actions {
    display: flex; gap: 8px; align-items: center;
  }

  .icon-btn {
    width: 34px; height: 34px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    font-size: 15px;
    transition: all 0.15s;
  }

  .icon-btn:hover { background: var(--surface3); border-color: var(--accent); }

  /* SCROLL CONTENT */
  .scroll-content {
    flex: 1;
    overflow-y: auto;
    scrollbar-width: none;
    padding-bottom: 70px;
  }

  .scroll-content::-webkit-scrollbar { display: none; }

  /* HOME SCREEN */
  .hero-new {
    margin: 16px;
    background: linear-gradient(135deg, #1a1a0a 0%, #0f1a0a 50%, #0a0f1a 100%);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 24px;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.15s;
  }

  .hero-new:hover { transform: scale(0.99); }

  .hero-new::before {
    content: '';
    position: absolute;
    top: -40px; right: -40px;
    width: 150px; height: 150px;
    background: radial-gradient(circle, rgba(232,255,71,0.12) 0%, transparent 70%);
    border-radius: 50%;
  }

  .hero-label {
    font-size: 11px; font-weight: 600;
    color: var(--accent);
    letter-spacing: 2px;
    text-transform: uppercase;
    font-family: var(--mono);
    margin-bottom: 8px;
  }

  .hero-title {
    font-size: 26px; font-weight: 800;
    line-height: 1.1; letter-spacing: -0.5px;
    margin-bottom: 16px;
  }

  .hero-title span { color: var(--accent); }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--accent);
    color: #000;
    border: none;
    border-radius: 12px;
    padding: 10px 18px;
    font-size: 13px; font-weight: 700;
    font-family: var(--font);
    cursor: pointer;
    letter-spacing: 0.2px;
    transition: all 0.15s;
  }

  .btn-primary:hover { transform: scale(1.02); }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px 10px;
  }

  .section-title {
    font-size: 13px; font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--text2);
    font-family: var(--mono);
  }

  .see-all {
    font-size: 12px; color: var(--accent);
    font-family: var(--mono);
    font-weight: 500; cursor: pointer;
  }

  /* PROJECTS GRID */
  .projects-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    padding: 0 16px;
  }

  .project-card {
    border-radius: 14px;
    overflow: hidden;
    background: var(--surface2);
    border: 1px solid var(--border);
    cursor: pointer;
    transition: transform 0.15s, border-color 0.15s;
  }

  .project-card:hover { transform: scale(0.98); border-color: var(--accent3); }

  .project-thumb {
    width: 100%; height: 90px;
    position: relative;
    overflow: hidden;
  }

  .thumb-gradient {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    font-size: 24px;
  }

  .project-badge {
    position: absolute;
    top: 6px; right: 6px;
    background: rgba(0,0,0,0.7);
    border-radius: 6px;
    padding: 2px 6px;
    font-size: 10px; font-weight: 600;
    font-family: var(--mono);
    color: #fff;
  }

  .project-info {
    padding: 10px 10px 10px;
  }

  .project-name {
    font-size: 12px; font-weight: 700;
    white-space: nowrap; overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 3px;
  }

  .project-meta {
    font-size: 10px; color: var(--text2);
    font-family: var(--mono);
  }

  /* TOOLS ROW */
  .tools-row {
    display: flex;
    gap: 10px;
    padding: 0 16px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .tools-row::-webkit-scrollbar { display: none; }

  .tool-chip {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 12px; font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }

  .tool-chip:hover { border-color: var(--accent); color: var(--accent); }
  .tool-chip.active { border-color: var(--accent); background: rgba(232,255,71,0.08); color: var(--accent); }

  /* BOTTOM NAV */
  .bottom-nav {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 70px;
    background: rgba(10,10,10,0.95);
    backdrop-filter: blur(20px);
    border-top: 1px solid var(--border);
    display: flex;
    align-items: flex-start;
    justify-content: space-around;
    padding: 10px 0 0;
    z-index: 50;
  }

  .nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    cursor: pointer;
    padding: 4px 20px;
    border-radius: 10px;
    transition: all 0.15s;
  }

  .nav-item .nav-icon { font-size: 20px; }
  .nav-item .nav-label {
    font-size: 9px; font-weight: 600; letter-spacing: 0.5px;
    text-transform: uppercase;
    color: var(--text3);
    font-family: var(--mono);
    transition: color 0.15s;
  }

  .nav-item.active .nav-label { color: var(--accent); }
  .nav-item.active .nav-icon { filter: drop-shadow(0 0 6px var(--accent)); }

  .nav-add {
    width: 44px; height: 44px;
    background: var(--accent);
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; color: #000; font-weight: 900;
    cursor: pointer;
    margin-top: -10px;
    box-shadow: 0 4px 20px rgba(232,255,71,0.4);
    transition: transform 0.15s;
    flex-direction: column;
  }

  .nav-add:hover { transform: scale(1.05); }
  .nav-add .nav-label { color: #000 !important; font-size: 8px; margin-top: 1px; }

  /* LIBRARY SCREEN */
  .filter-tabs {
    display: flex;
    gap: 8px;
    padding: 12px 16px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .filter-tabs::-webkit-scrollbar { display: none; }

  .filter-tab {
    flex-shrink: 0;
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 12px; font-weight: 600;
    background: var(--surface2);
    border: 1px solid var(--border);
    cursor: pointer;
    transition: all 0.15s;
    font-family: var(--mono);
  }

  .filter-tab.active {
    background: var(--accent);
    color: #000;
    border-color: var(--accent);
  }

  .media-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px;
    padding: 0 2px;
  }

  .media-item {
    aspect-ratio: 1;
    background: var(--surface2);
    border-radius: 6px;
    overflow: hidden;
    cursor: pointer;
    position: relative;
    transition: transform 0.15s;
  }

  .media-item:hover { transform: scale(0.97); }

  .media-thumb {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    font-size: 28px;
  }

  .media-dur {
    position: absolute;
    bottom: 5px; right: 5px;
    background: rgba(0,0,0,0.75);
    border-radius: 4px;
    padding: 1px 5px;
    font-size: 9px; font-weight: 600;
    font-family: var(--mono);
  }

  .media-sel {
    position: absolute;
    top: 5px; right: 5px;
    width: 18px; height: 18px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.5);
    background: rgba(0,0,0,0.4);
  }

  /* EDITOR SCREEN */
  .editor-wrap { display: flex; flex-direction: column; flex: 1; overflow: hidden; }

  .preview-area {
    height: 200px;
    background: #000;
    position: relative;
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
  }

  .preview-video {
    width: 100%; height: 100%;
    background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
    display: flex; align-items: center; justify-content: center;
    font-size: 40px;
    position: relative;
  }

  .preview-overlay {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    padding: 8px 12px;
    background: linear-gradient(transparent, rgba(0,0,0,0.7));
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }

  .timecode {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--accent);
    font-weight: 500;
  }

  .play-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    padding: 10px 20px;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
    flex-shrink: 0;
  }

  .ctrl-btn {
    background: none;
    border: none;
    color: var(--text2);
    font-size: 18px;
    cursor: pointer;
    padding: 4px;
    transition: color 0.15s;
  }

  .ctrl-btn:hover { color: var(--text); }

  .play-btn {
    width: 42px; height: 42px;
    border-radius: 50%;
    background: var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; cursor: pointer;
    box-shadow: 0 0 20px rgba(232,255,71,0.3);
    transition: transform 0.15s;
    border: none;
  }

  .play-btn:hover { transform: scale(1.05); }

  /* TIMELINE */
  .timeline-area {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .timeline-ruler {
    height: 24px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 12px;
    position: relative;
    flex-shrink: 0;
    overflow: hidden;
  }

  .ruler-marks {
    display: flex;
    gap: 0;
    position: absolute;
    left: 0; top: 0; bottom: 0;
  }

  .ruler-mark {
    width: 40px;
    border-right: 1px solid var(--border);
    height: 100%;
    display: flex;
    align-items: flex-end;
    padding-bottom: 3px;
    padding-left: 3px;
  }

  .ruler-mark span {
    font-size: 8px;
    color: var(--text3);
    font-family: var(--mono);
  }

  .timeline-playhead {
    position: absolute;
    top: 0; bottom: 0;
    width: 2px;
    background: var(--accent);
    left: 120px;
    z-index: 10;
  }

  .timeline-playhead::before {
    content: '';
    position: absolute;
    top: -2px; left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top: 6px solid var(--accent);
  }

  .tracks-container {
    flex: 1;
    overflow-y: auto;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
    padding: 6px 0;
  }

  .track-row {
    display: flex;
    align-items: center;
    height: 40px;
    margin-bottom: 4px;
  }

  .track-label {
    width: 50px;
    flex-shrink: 0;
    font-size: 9px;
    font-weight: 700;
    font-family: var(--mono);
    color: var(--text3);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding-left: 8px;
    text-align: right;
    padding-right: 8px;
  }

  .track-content {
    flex: 1;
    height: 100%;
    position: relative;
    min-width: 300px;
  }

  .track-clip {
    position: absolute;
    height: 32px;
    top: 4px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    padding: 0 8px;
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
    overflow: hidden;
    white-space: nowrap;
    border: 1px solid transparent;
    transition: border-color 0.15s;
  }

  .track-clip.video { background: linear-gradient(90deg, #1a3a5c, #1e4a7a); border-color: #2a6aaa; color: var(--accent3); }
  .track-clip.video2 { background: linear-gradient(90deg, #1a3a5c, #1e4a7a); border-color: #2a6aaa; color: var(--accent3); }
  .track-clip.audio { background: linear-gradient(90deg, #1a3a1a, #1e5a1e); border-color: #2a8a2a; color: #7fff7f; }
  .track-clip.text-t { background: linear-gradient(90deg, #3a1a3a, #5a1e5a); border-color: #aa2aaa; color: #ff9fff; }
  .track-clip.fx { background: linear-gradient(90deg, #3a2a0a, #5a3a0a); border-color: #aa6a0a; color: var(--accent); }

  .track-clip:hover { border-color: rgba(255,255,255,0.3) !important; }

  .clip-handle {
    position: absolute;
    right: 0; top: 0; bottom: 0;
    width: 6px;
    background: rgba(255,255,255,0.2);
    border-radius: 0 6px 6px 0;
    cursor: ew-resize;
  }

  /* EDITOR TOOLBAR */
  .editor-toolbar {
    display: flex;
    gap: 6px;
    padding: 8px 12px;
    border-top: 1px solid var(--border);
    overflow-x: auto;
    scrollbar-width: none;
    background: var(--surface);
    flex-shrink: 0;
  }

  .editor-toolbar::-webkit-scrollbar { display: none; }

  .tool-btn {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 8px 12px;
    cursor: pointer;
    transition: all 0.15s;
    min-width: 50px;
  }

  .tool-btn:hover { border-color: var(--accent); }
  .tool-btn.active { border-color: var(--accent); background: rgba(232,255,71,0.06); }

  .tool-btn .t-icon { font-size: 16px; }
  .tool-btn .t-label {
    font-size: 9px; font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text2);
    font-family: var(--mono);
  }

  .tool-btn:hover .t-label, .tool-btn.active .t-label { color: var(--accent); }

  /* EXPORT SCREEN */
  .export-wrap { padding: 16px; display: flex; flex-direction: column; gap: 14px; }

  .export-preview {
    width: 100%;
    aspect-ratio: 16/9;
    background: #000;
    border-radius: 16px;
    overflow: hidden;
    position: relative;
    border: 1px solid var(--border);
  }

  .export-preview-inner {
    width: 100%; height: 100%;
    background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460);
    display: flex; align-items: center; justify-content: center;
    font-size: 36px;
  }

  .export-badge {
    position: absolute;
    bottom: 10px; left: 50%;
    transform: translateX(-50%);
    background: rgba(0,0,0,0.7);
    border-radius: 8px;
    padding: 4px 12px;
    font-size: 11px; font-weight: 600;
    font-family: var(--mono);
    color: var(--accent);
    white-space: nowrap;
  }

  .export-section {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
  }

  .export-section-title {
    padding: 12px 16px 8px;
    font-size: 10px; font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--text2);
    font-family: var(--mono);
    border-bottom: 1px solid var(--border);
  }

  .export-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    cursor: pointer;
    transition: background 0.15s;
    border-bottom: 1px solid var(--border);
  }

  .export-option:last-child { border-bottom: none; }
  .export-option:hover { background: var(--surface3); }

  .export-opt-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .export-opt-icon {
    width: 32px; height: 32px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px;
  }

  .export-opt-info .opt-name {
    font-size: 13px; font-weight: 600;
    margin-bottom: 2px;
  }

  .export-opt-info .opt-desc {
    font-size: 10px; color: var(--text2);
    font-family: var(--mono);
  }

  .radio-dot {
    width: 18px; height: 18px;
    border-radius: 50%;
    border: 2px solid var(--border);
    display: flex; align-items: center; justify-content: center;
  }

  .radio-dot.selected { border-color: var(--accent); }

  .radio-dot.selected::after {
    content: '';
    width: 8px; height: 8px;
    border-radius: 50%;
    background: var(--accent);
  }

  .export-btn-wrap { padding: 0 16px 16px; }

  .btn-export {
    width: 100%;
    background: var(--accent);
    color: #000;
    border: none;
    border-radius: 16px;
    padding: 16px;
    font-size: 15px; font-weight: 800;
    font-family: var(--font);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    letter-spacing: 0.3px;
    transition: all 0.15s;
    box-shadow: 0 4px 24px rgba(232,255,71,0.3);
  }

  .btn-export:hover { transform: scale(1.01); box-shadow: 0 6px 30px rgba(232,255,71,0.45); }

  /* SETTINGS */
  .settings-wrap { padding: 16px; display: flex; flex-direction: column; gap: 10px; }

  .settings-avatar {
    display: flex;
    align-items: center;
    gap: 14px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 16px;
    margin-bottom: 4px;
  }

  .avatar-ring {
    width: 52px; height: 52px;
    border-radius: 50%;
    border: 2px solid var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
    background: var(--surface3);
    flex-shrink: 0;
  }

  .avatar-info .name { font-size: 16px; font-weight: 700; margin-bottom: 2px; }
  .avatar-info .email { font-size: 11px; color: var(--text2); font-family: var(--mono); }

  .settings-group {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 14px;
    overflow: hidden;
  }

  .settings-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px;
    cursor: pointer;
    transition: background 0.1s;
    border-bottom: 1px solid var(--border);
  }

  .settings-item:last-child { border-bottom: none; }
  .settings-item:hover { background: var(--surface3); }

  .settings-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .settings-icon {
    width: 30px; height: 30px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
  }

  .settings-name { font-size: 13px; font-weight: 600; }
  .settings-arrow { color: var(--text3); font-size: 14px; }

  .toggle {
    width: 38px; height: 22px;
    border-radius: 11px;
    background: var(--surface3);
    border: 1px solid var(--border);
    position: relative;
    cursor: pointer;
    transition: background 0.2s;
    flex-shrink: 0;
  }

  .toggle.on { background: var(--accent); border-color: var(--accent); }

  .toggle::after {
    content: '';
    position: absolute;
    width: 16px; height: 16px;
    border-radius: 50%;
    background: #000;
    top: 2px; left: 2px;
    transition: left 0.2s;
  }

  .toggle.on::after { left: 18px; }

  /* OUTER WRAPPER */
  .outer {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(ellipse at 50% 30%, #1a1a0f 0%, #0a0a0a 60%);
    padding: 20px;
    font-family: 'Syne', sans-serif;
  }

  .device-frame {
    position: relative;
  }

  .device-outer {
    background: #151515;
    border-radius: 50px;
    padding: 6px;
    box-shadow:
      0 0 0 1px #333,
      0 60px 160px rgba(0,0,0,0.9),
      inset 0 1px 0 rgba(255,255,255,0.08);
  }

  .screen-nav-tabs {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin-top: 20px;
  }

  .screen-tab {
    padding: 7px 16px;
    border-radius: 20px;
    font-size: 11px; font-weight: 600;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.5);
    cursor: pointer;
    font-family: 'DM Mono', monospace;
    transition: all 0.2s;
  }

  .screen-tab.active {
    background: var(--accent);
    color: #000;
    border-color: var(--accent);
  }

  .screen-tab:hover:not(.active) {
    border-color: rgba(255,255,255,0.3);
    color: rgba(255,255,255,0.8);
  }
`;

const projects = [
  { name: "Vlog Enero", dur: "2:34", emoji: "🌅", grad: "linear-gradient(135deg,#1a0a2e,#2e1a0a)" },
  { name: "Tutorial React", dur: "8:12", emoji: "💻", grad: "linear-gradient(135deg,#0a1a2e,#0a2e1a)" },
  { name: "Short Viral", dur: "0:58", emoji: "🔥", grad: "linear-gradient(135deg,#2e0a0a,#2e2a0a)" },
  { name: "Podcast Ep.4", dur: "45:00", emoji: "🎙️", grad: "linear-gradient(135deg,#0a2e2e,#1a0a2e)" },
];

const mediaItems = [
  { emoji: "🌆", dur: "0:34", type: "video" },
  { emoji: "🎵", dur: null, type: "audio" },
  { emoji: "🏞️", dur: "1:12", type: "video" },
  { emoji: "📸", dur: null, type: "photo" },
  { emoji: "🎬", dur: "2:05", type: "video" },
  { emoji: "🌊", dur: "0:48", type: "video" },
  { emoji: "🎤", dur: null, type: "audio" },
  { emoji: "🌃", dur: "1:30", type: "video" },
  { emoji: "📷", dur: null, type: "photo" },
];

function HomeScreen({ onNav }) {
  return (
    <div className="screen">
      <div className="nav-bar">
        <div className="nav-logo">
          <div className="logo-mark">OC</div>
          <div className="logo-text">Open<span>Cut</span></div>
        </div>
        <div className="nav-actions">
          <div className="icon-btn">🔍</div>
          <div className="icon-btn">⚙️</div>
        </div>
      </div>
      <div className="scroll-content">
        <div className="hero-new" onClick={() => onNav("editor")}>
          <div className="hero-label">✦ Nuevo Proyecto</div>
          <div className="hero-title">Edita sin<br /><span>límites</span></div>
          <button className="btn-primary">
            <span>＋</span> Crear ahora
          </button>
        </div>

        <div className="section-header">
          <div className="section-title">Herramientas</div>
        </div>

        <div className="tools-row">
          {[
            { icon: "✂️", label: "Cortar" },
            { icon: "🎨", label: "Filtros" },
            { icon: "💬", label: "Texto" },
            { icon: "🎵", label: "Audio" },
            { icon: "⚡", label: "Efectos" },
            { icon: "📐", label: "Recortar" },
          ].map((t) => (
            <div key={t.label} className="tool-chip" onClick={() => onNav("editor")}>
              <span>{t.icon}</span> {t.label}
            </div>
          ))}
        </div>

        <div className="section-header">
          <div className="section-title">Recientes</div>
          <div className="see-all">Ver todo →</div>
        </div>

        <div className="projects-grid">
          {projects.map((p) => (
            <div key={p.name} className="project-card" onClick={() => onNav("editor")}>
              <div className="project-thumb">
                <div className="thumb-gradient" style={{ background: p.grad }}>
                  {p.emoji}
                </div>
                <div className="project-badge">{p.dur}</div>
              </div>
              <div className="project-info">
                <div className="project-name">{p.name}</div>
                <div className="project-meta">Editado hoy</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}

function LibraryScreen({ onNav }) {
  const [active, setActive] = useState("Todos");
  const tabs = ["Todos", "Videos", "Fotos", "Audio"];
  return (
    <div className="screen">
      <div className="nav-bar">
        <div className="logo-text" style={{ fontSize: 17 }}>Biblioteca</div>
        <div className="nav-actions">
          <div className="icon-btn">＋</div>
          <div className="icon-btn">⋯</div>
        </div>
      </div>
      <div className="filter-tabs">
        {tabs.map((t) => (
          <div key={t} className={`filter-tab ${active === t ? "active" : ""}`} onClick={() => setActive(t)}>
            {t}
          </div>
        ))}
      </div>
      <div className="scroll-content">
        <div className="media-grid">
          {mediaItems.map((m, i) => (
            <div key={i} className="media-item" onClick={() => onNav("editor")}>
              <div className="media-thumb" style={{
                background: m.type === "video" ? "linear-gradient(135deg,#0a1a2e,#1a2e3a)" :
                  m.type === "audio" ? "linear-gradient(135deg,#0a1a0a,#1a2e1a)" :
                    "linear-gradient(135deg,#2e1a0a,#3a2a0a)"
              }}>
                {m.emoji}
              </div>
              {m.dur && <div className="media-dur">{m.dur}</div>}
              <div className="media-sel" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EditorScreen() {
  const [playing, setPlaying] = useState(false);
  const [activeTool, setActiveTool] = useState("cut");
  const tools = [
    { id: "cut", icon: "✂️", label: "Cortar" },
    { id: "speed", icon: "⚡", label: "Velocidad" },
    { id: "filter", icon: "🎨", label: "Filtro" },
    { id: "text", icon: "💬", label: "Texto" },
    { id: "audio", icon: "🎵", label: "Audio" },
    { id: "fx", icon: "✨", label: "Efectos" },
    { id: "crop", icon: "📐", label: "Recortar" },
    { id: "adj", icon: "🎚️", label: "Ajustar" },
  ];

  return (
    <div className="screen">
      <div className="nav-bar" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="icon-btn">←</div>
        <div className="logo-text" style={{ fontSize: 14 }}>Vlog Enero</div>
        <div style={{ display: "flex", gap: 6 }}>
          <div className="icon-btn">↩</div>
          <button className="btn-primary" style={{ padding: "6px 14px", fontSize: 12 }}>
            Exportar
          </button>
        </div>
      </div>
      <div className="editor-wrap">
        <div className="preview-area">
          <div className="preview-video">🌅</div>
          <div className="preview-overlay">
            <div className="timecode">00:00:08.14</div>
            <div className="timecode" style={{ color: "var(--text2)" }}>/ 02:34.00</div>
          </div>
        </div>

        <div className="play-controls">
          <button className="ctrl-btn">⏮</button>
          <button className="ctrl-btn">⏪</button>
          <button className="play-btn" onClick={() => setPlaying(!playing)}>
            {playing ? "⏸" : "▶"}
          </button>
          <button className="ctrl-btn">⏩</button>
          <button className="ctrl-btn">⏭</button>
        </div>

        <div className="timeline-area">
          <div className="timeline-ruler">
            <div className="timeline-playhead" />
            <div className="ruler-marks">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="ruler-mark">
                  <span>{i > 0 ? `${i * 10}s` : ""}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="tracks-container">
            {[
              { label: "VID", clips: [{ cls: "video", left: 0, width: 140, text: "🌅 clip_01" }, { cls: "video2", left: 148, width: 110, text: "🌆 clip_02" }] },
              { label: "AUD", clips: [{ cls: "audio", left: 0, width: 260, text: "🎵 música.mp3" }] },
              { label: "TXT", clips: [{ cls: "text-t", left: 30, width: 80, text: "💬 Título" }] },
              { label: "FX", clips: [{ cls: "fx", left: 0, width: 60, text: "✨ fade" }, { cls: "fx", left: 140, width: 50, text: "⚡ zoom" }] },
            ].map((track) => (
              <div key={track.label} className="track-row">
                <div className="track-label">{track.label}</div>
                <div className="track-content">
                  {track.clips.map((clip, i) => (
                    <div
                      key={i}
                      className={`track-clip ${clip.cls}`}
                      style={{ left: clip.left, width: clip.width }}
                    >
                      {clip.text}
                      <div className="clip-handle" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="editor-toolbar">
          {tools.map((t) => (
            <div
              key={t.id}
              className={`tool-btn ${activeTool === t.id ? "active" : ""}`}
              onClick={() => setActiveTool(t.id)}
            >
              <span className="t-icon">{t.icon}</span>
              <span className="t-label">{t.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ExportScreen() {
  const [selected, setSelected] = useState("1080p");
  const [fmt, setFmt] = useState("MP4");
  const qualities = [
    { id: "4k", name: "4K Ultra HD", desc: "3840×2160 · ~800MB", icon: "🔷", color: "#1a3a5c" },
    { id: "1080p", name: "Full HD 1080p", desc: "1920×1080 · ~200MB", icon: "⬡", color: "#1a3a1a" },
    { id: "720p", name: "HD 720p", desc: "1280×720 · ~80MB", icon: "▫", color: "#2e1a0a" },
  ];
  const formats = ["MP4", "MOV", "WebM", "GIF"];

  return (
    <div className="screen">
      <div className="nav-bar">
        <div className="icon-btn">←</div>
        <div className="logo-text" style={{ fontSize: 14 }}>Exportar</div>
        <div style={{ width: 34 }} />
      </div>
      <div className="scroll-content">
        <div className="export-wrap">
          <div className="export-preview">
            <div className="export-preview-inner">🌅</div>
            <div className="export-badge">Vlog Enero · 02:34 · {selected} {fmt}</div>
          </div>

          <div className="export-section">
            <div className="export-section-title">Calidad</div>
            {qualities.map((q) => (
              <div key={q.id} className="export-option" onClick={() => setSelected(q.id)}>
                <div className="export-opt-left">
                  <div className="export-opt-icon" style={{ background: q.color, fontSize: 17 }}>{q.icon}</div>
                  <div className="export-opt-info">
                    <div className="opt-name">{q.name}</div>
                    <div className="opt-desc">{q.desc}</div>
                  </div>
                </div>
                <div className={`radio-dot ${selected === q.id ? "selected" : ""}`} />
              </div>
            ))}
          </div>

          <div className="export-section">
            <div className="export-section-title">Formato</div>
            <div style={{ display: "flex", gap: 8, padding: "12px 16px" }}>
              {formats.map((f) => (
                <div
                  key={f}
                  onClick={() => setFmt(f)}
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: 10,
                    textAlign: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: "var(--mono)",
                    background: fmt === f ? "var(--accent)" : "var(--surface3)",
                    color: fmt === f ? "#000" : "var(--text2)",
                    border: `1px solid ${fmt === f ? "var(--accent)" : "var(--border)"}`,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="export-btn-wrap">
          <button className="btn-export">
            <span>↓</span> Exportar Video
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsScreen() {
  const [darkMode, setDarkMode] = useState(true);
  const [hwAccel, setHwAccel] = useState(true);
  const [autoSave, setAutoSave] = useState(false);

  const sections = [
    {
      title: "Cuenta",
      items: [
        { icon: "👤", bg: "#1a1a3a", name: "Perfil", arrow: true },
        { icon: "🔒", bg: "#1a2a1a", name: "Privacidad", arrow: true },
      ]
    },
    {
      title: "Preferencias",
      items: [
        { icon: "🌑", bg: "#2a2a2a", name: "Modo oscuro", toggle: true, val: darkMode, set: setDarkMode },
        { icon: "⚡", bg: "#2a1a0a", name: "Aceleración HW", toggle: true, val: hwAccel, set: setHwAccel },
        { icon: "💾", bg: "#0a1a2a", name: "Auto-guardar", toggle: true, val: autoSave, set: setAutoSave },
      ]
    },
    {
      title: "Proyecto",
      items: [
        { icon: "📁", bg: "#1a2a1a", name: "Almacenamiento", arrow: true },
        { icon: "🎬", bg: "#2a1a1a", name: "Formato por defecto", arrow: true },
      ]
    },
    {
      title: "Acerca de",
      items: [
        { icon: "ℹ️", bg: "#1a1a2a", name: "OpenCut v0.1.0", arrow: true },
        { icon: "⭐", bg: "#2a2a0a", name: "Dar una estrella en GitHub", arrow: true },
      ]
    }
  ];

  return (
    <div className="screen">
      <div className="nav-bar">
        <div className="logo-text" style={{ fontSize: 17 }}>Ajustes</div>
        <div style={{ width: 34 }} />
      </div>
      <div className="scroll-content">
        <div className="settings-wrap">
          <div className="settings-avatar">
            <div className="avatar-ring">👤</div>
            <div className="avatar-info">
              <div className="name">Usuario</div>
              <div className="email">open source · libre · gratis</div>
            </div>
          </div>
          {sections.map((s) => (
            <div key={s.title}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--text3)", fontFamily: "var(--mono)", padding: "4px 4px 6px" }}>
                {s.title}
              </div>
              <div className="settings-group">
                {s.items.map((item) => (
                  <div key={item.name} className="settings-item">
                    <div className="settings-left">
                      <div className="settings-icon" style={{ background: item.bg }}>{item.icon}</div>
                      <div className="settings-name">{item.name}</div>
                    </div>
                    {item.toggle && (
                      <div className={`toggle ${item.val ? "on" : ""}`} onClick={() => item.set(!item.val)} />
                    )}
                    {item.arrow && <div className="settings-arrow">›</div>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");

  const navItems = [
    { id: "home", icon: "⊞", label: "Inicio" },
    { id: "library", icon: "◫", label: "Medios" },
    { id: "editor", icon: null, label: "Nuevo" },
    { id: "export", icon: "↑", label: "Exportar" },
    { id: "settings", icon: "⊙", label: "Ajustes" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="outer">
        <div>
          <div className="device-frame">
            <div className="device-outer">
              <div className="app">
                <div className="notch" />
                <div className="status-bar">
                  <span>9:41</span>
                  <span style={{ color: "var(--accent)", fontWeight: 600 }}>OpenCut</span>
                  <span>▲▲▲ 100%</span>
                </div>

                {screen === "home" && <HomeScreen onNav={setScreen} />}
                {screen === "library" && <LibraryScreen onNav={setScreen} />}
                {screen === "editor" && <EditorScreen />}
                {screen === "export" && <ExportScreen />}
                {screen === "settings" && <SettingsScreen />}

                <div className="bottom-nav">
                  {navItems.map((n) =>
                    n.id === "editor" ? (
                      <div key={n.id} className="nav-add" onClick={() => setScreen("editor")}>
                        <span style={{ fontSize: 24, lineHeight: 1 }}>＋</span>
                        <span className="nav-label">Nuevo</span>
                      </div>
                    ) : (
                      <div
                        key={n.id}
                        className={`nav-item ${screen === n.id ? "active" : ""}`}
                        onClick={() => setScreen(n.id)}
                      >
                        <span className="nav-icon">{n.icon}</span>
                        <span className="nav-label">{n.label}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="screen-nav-tabs">
            {["home", "library", "editor", "export", "settings"].map((s) => (
              <div
                key={s}
                className={`screen-tab ${screen === s ? "active" : ""}`}
                onClick={() => setScreen(s)}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
