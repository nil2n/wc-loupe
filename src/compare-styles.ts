export const COMPARE_STYLES = `
:host {
  --ic-pos: 50%;
  --ic-radius: 4px;
  --ic-border: rgba(15, 23, 42, 0.08);
  --ic-divider-color: rgba(255, 255, 255, 0.92);
  --ic-divider-shadow: 0 0 12px rgba(15, 23, 42, 0.28);
  --ic-handle-bg: rgba(255, 255, 255, 0.92);
  --ic-handle-fg: #0f172a;
  --ic-handle-border: rgba(15, 23, 42, 0.1);
  --ic-handle-shadow: 0 8px 24px rgba(15, 23, 42, 0.18), 0 1px 2px rgba(15, 23, 42, 0.08);
  --ic-badge-bg: rgba(255, 255, 255, 0.84);
  --ic-badge-fg: #0f172a;
  --ic-badge-border: rgba(15, 23, 42, 0.08);
  --ic-focus-ring: #0f172a;
  --ic-font: ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

  display: block;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  font-family: var(--ic-font);
}

:host([theme='dark']) {
  --ic-border: rgba(255, 255, 255, 0.12);
  --ic-handle-bg: rgba(15, 23, 42, 0.88);
  --ic-handle-fg: #f8fafc;
  --ic-handle-border: rgba(255, 255, 255, 0.18);
  --ic-badge-bg: rgba(15, 23, 42, 0.78);
  --ic-badge-fg: #f8fafc;
  --ic-badge-border: rgba(255, 255, 255, 0.14);
  --ic-focus-ring: #f8fafc;
}

@media (prefers-color-scheme: dark) {
  :host(:not([theme='light'])) {
    --ic-border: rgba(255, 255, 255, 0.12);
    --ic-handle-bg: rgba(15, 23, 42, 0.88);
    --ic-handle-fg: #f8fafc;
    --ic-handle-border: rgba(255, 255, 255, 0.18);
    --ic-badge-bg: rgba(15, 23, 42, 0.78);
    --ic-badge-fg: #f8fafc;
    --ic-badge-border: rgba(255, 255, 255, 0.14);
    --ic-focus-ring: #f8fafc;
  }
}

:host([disabled]) {
  opacity: 0.65;
  pointer-events: none;
}

.container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: var(--ic-radius);
  border: 1px solid var(--ic-border);
  background: #f1f5f9;
  cursor: ew-resize;
  isolation: isolate;
}

:host([orientation='vertical']) .container {
  cursor: ns-resize;
}

.layer-before,
.layer-after {
  width: 100%;
  height: 100%;
}

.layer-before {
  position: relative;
}

.layer-after {
  position: absolute;
  inset: 0;
  clip-path: inset(0 0 0 var(--ic-pos));
  will-change: clip-path;
}

:host([orientation='vertical']) .layer-after {
  clip-path: inset(var(--ic-pos) 0 0 0);
}

::slotted(img),
::slotted(picture) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  user-select: none;
  -webkit-user-drag: none;
}

.divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--ic-pos);
  width: 1.5px;
  transform: translateX(-50%);
  background: var(--ic-divider-color);
  box-shadow: var(--ic-divider-shadow);
  pointer-events: none;
  z-index: 2;
}

:host([orientation='vertical']) .divider {
  top: var(--ic-pos);
  bottom: auto;
  left: 0;
  right: 0;
  width: 100%;
  height: 1.5px;
  transform: translateY(-50%);
}

.handle {
  position: absolute;
  top: 50%;
  left: var(--ic-pos);
  transform: translate(-50%, -50%);
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--ic-handle-border);
  border-radius: 9999px;
  background: var(--ic-handle-bg);
  color: var(--ic-handle-fg);
  box-shadow: var(--ic-handle-shadow);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: inherit;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease;
}

:host([orientation='vertical']) .handle {
  top: var(--ic-pos);
  left: 50%;
}

.handle:hover {
  transform: translate(-50%, -50%) scale(1.06);
}

.handle:active {
  transform: translate(-50%, -50%) scale(0.96);
}

.handle:focus-visible {
  outline: 2px solid var(--ic-focus-ring);
  outline-offset: 3px;
}

.handle svg {
  width: 18px;
  height: 18px;
  transition: transform 180ms ease;
}

:host([orientation='vertical']) .handle svg {
  transform: rotate(90deg);
}

.label {
  position: absolute;
  z-index: 2;
  padding: 5px 10px;
  border-radius: 4px;
  border: 1px solid var(--ic-badge-border);
  background: var(--ic-badge-bg);
  color: var(--ic-badge-fg);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

.label-before {
  top: 14px;
  left: 14px;
}

.label-after {
  top: 14px;
  right: 14px;
}

:host([orientation='vertical']) .label-after {
  top: auto;
  bottom: 14px;
  right: auto;
  left: 14px;
}

:host([hide-labels]) .label {
  display: none;
}

.expand-btn {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 4;
  display: none;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--ic-badge-border);
  border-radius: 9999px;
  background: var(--ic-badge-bg);
  color: var(--ic-badge-fg);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.1);
  transition: background-color 160ms ease, border-color 160ms ease, opacity 160ms ease;
}

:host([expandable]) .expand-btn {
  display: inline-flex;
}

.expand-btn:hover {
  background: var(--ic-handle-bg);
  border-color: var(--ic-handle-border);
}

.expand-btn:focus-visible {
  outline: 2px solid var(--ic-focus-ring);
  outline-offset: 2px;
}

.expand-btn svg {
  width: 15px;
  height: 15px;
}

@media (prefers-reduced-motion: reduce) {
  .handle,
  .handle svg,
  .expand-btn {
    transition: none;
  }
}
`;
