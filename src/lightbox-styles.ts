export const LIGHTBOX_STYLES = `
:host {
  --lb-backdrop: rgba(250, 250, 252, 0.72);
  --lb-backdrop-blur: 18px;
  --lb-surface: rgba(255, 255, 255, 0.82);
  --lb-surface-hover: #ffffff;
  --lb-border: rgba(15, 23, 42, 0.08);
  --lb-fg: #0f172a;
  --lb-fg-muted: #64748b;
  --lb-shadow: 0 12px 36px rgba(15, 23, 42, 0.12), 0 1px 2px rgba(15, 23, 42, 0.05);
  --lb-media-shadow: 0 24px 64px rgba(15, 23, 42, 0.14);
  --lb-focus-ring: #0f172a;
  --lb-thumb-active: #0f172a;
  --lb-font: ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

:host([theme='dark']) {
  --lb-backdrop: rgba(9, 11, 16, 0.72);
  --lb-surface: rgba(24, 28, 38, 0.8);
  --lb-surface-hover: rgba(38, 44, 58, 0.94);
  --lb-border: rgba(255, 255, 255, 0.12);
  --lb-fg: #f8fafc;
  --lb-fg-muted: #94a3b8;
  --lb-shadow: 0 12px 36px rgba(0, 0, 0, 0.4);
  --lb-media-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
  --lb-focus-ring: #f8fafc;
  --lb-thumb-active: #f8fafc;
}

@media (prefers-color-scheme: dark) {
  :host(:not([theme='light'])) {
    --lb-backdrop: rgba(9, 11, 16, 0.72);
    --lb-surface: rgba(24, 28, 38, 0.8);
    --lb-surface-hover: rgba(38, 44, 58, 0.94);
    --lb-border: rgba(255, 255, 255, 0.12);
    --lb-fg: #f8fafc;
    --lb-fg-muted: #94a3b8;
    --lb-shadow: 0 12px 36px rgba(0, 0, 0, 0.4);
    --lb-media-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
    --lb-focus-ring: #f8fafc;
    --lb-thumb-active: #f8fafc;
  }
}

dialog {
  width: 100vw;
  height: 100dvh;
  max-width: 100vw;
  max-height: 100dvh;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--lb-fg);
  font-family: var(--lb-font);
  overflow: hidden;
  overscroll-behavior: contain;
}

dialog::backdrop {
  background: var(--lb-backdrop);
  backdrop-filter: blur(var(--lb-backdrop-blur)) saturate(140%);
  -webkit-backdrop-filter: blur(var(--lb-backdrop-blur)) saturate(140%);
}

.shell {
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 16px 20px 20px;
  gap: 12px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  z-index: 4;
}

.counter {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 14px;
  border-radius: 9999px;
  border: 1px solid var(--lb-border);
  background: var(--lb-surface);
  color: var(--lb-fg-muted);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  box-shadow: var(--lb-shadow);
}

.actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 9999px;
  border: 1px solid var(--lb-border);
  background: var(--lb-surface);
  box-shadow: var(--lb-shadow);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 9999px;
  background: transparent;
  color: var(--lb-fg);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background-color 140ms ease, opacity 140ms ease;
}

.icon-btn:hover:not(:disabled) {
  background: var(--lb-surface-hover);
}

.icon-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.icon-btn:focus-visible,
.nav-btn:focus-visible,
.thumb-btn:focus-visible {
  outline: 2px solid var(--lb-focus-ring);
  outline-offset: 2px;
}

.icon-btn svg {
  width: 16px;
  height: 16px;
}

.stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  overflow: hidden;
}

.media-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  max-height: 100%;
  transform-origin: center center;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.media-wrap.zoomed {
  cursor: grab;
}

.media-wrap.panning {
  cursor: grabbing;
  transition: none;
}

.stage-img {
  display: block;
  max-width: min(88vw, 1280px);
  max-height: 74dvh;
  border-radius: 4px;
  box-shadow: var(--lb-media-shadow);
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

.stage-compare {
  width: min(88vw, 1080px);
  max-height: 74dvh;
  aspect-ratio: 16 / 10;
  box-shadow: var(--lb-media-shadow);
  border-radius: 4px;
}

.empty-state {
  padding: 24px 32px;
  border-radius: 6px;
  border: 1px solid var(--lb-border);
  background: var(--lb-surface);
  color: var(--lb-fg-muted);
  font-size: 14px;
}

.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 1px solid var(--lb-border);
  border-radius: 9999px;
  background: var(--lb-surface);
  color: var(--lb-fg);
  box-shadow: var(--lb-shadow);
  cursor: pointer;
  transition: transform 160ms ease, background-color 160ms ease, opacity 160ms ease;
}

.nav-btn[hidden] {
  display: none;
}

.nav-btn:hover:not(:disabled) {
  background: var(--lb-surface-hover);
  transform: translateY(-50%) scale(1.06);
}

.nav-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.nav-btn.prev {
  left: 8px;
}

.nav-btn.next {
  right: 8px;
}

.nav-btn svg {
  width: 18px;
  height: 18px;
}

.caption {
  min-height: 20px;
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  color: var(--lb-fg-muted);
  letter-spacing: 0.01em;
}

.thumbs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  overflow-x: auto;
  padding: 4px 8px;
}

.thumbs[hidden] {
  display: none;
}

.thumb-btn {
  flex: 0 0 auto;
  width: 56px;
  height: 40px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 4px;
  overflow: hidden;
  background: var(--lb-surface);
  opacity: 0.55;
  cursor: pointer;
  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms ease;
}

.thumb-btn:hover {
  opacity: 0.9;
}

.thumb-btn[aria-current='true'] {
  opacity: 1;
  border-color: var(--lb-thumb-active);
  transform: translateY(-1px);
}

.thumb-btn img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 640px) {
  .shell {
    padding: 14px 16px max(18px, env(safe-area-inset-bottom));
    gap: 10px;
  }

  .stage {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr auto;
    gap: 10px 12px;
    align-items: center;
    justify-items: center;
  }

  .media-wrap {
    grid-column: 1 / -1;
    grid-row: 1;
    width: 100%;
    max-height: 100%;
  }

  .stage-img {
    max-width: 100%;
    max-height: 62dvh;
  }

  .stage-compare {
    width: 100%;
    max-height: 62dvh;
  }

  .nav-btn {
    position: static;
    transform: none;
    grid-row: 2;
    width: 44px;
    height: 40px;
  }

  .nav-btn:hover:not(:disabled) {
    transform: scale(1.04);
  }

  .nav-btn.prev {
    justify-self: end;
  }

  .nav-btn.next {
    justify-self: start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .media-wrap,
  .icon-btn,
  .nav-btn,
  .thumb-btn {
    transition: none;
  }
}
`;
