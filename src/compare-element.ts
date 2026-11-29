import { COMPARE_STYLES } from './compare-styles';
import { getMessages } from './i18n';
import type {
  CompareChangeDetail,
  CompareExpandDetail,
  CompareOrientation,
  MediaLang,
  MediaTheme,
} from './types';

export class LoupeCompareElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return [
      'value',
      'orientation',
      'before-label',
      'after-label',
      'hide-labels',
      'expandable',
      'theme',
      'disabled',
      'step',
      'lang',
    ];
  }

  private _value = 50;
  private _dragging = false;
  private _container!: HTMLDivElement;
  private _handle!: HTMLButtonElement;
  private _beforeLabelEl!: HTMLSpanElement;
  private _afterLabelEl!: HTMLSpanElement;
  private _expandBtn!: HTMLButtonElement;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>${COMPARE_STYLES}</style>
      <div class="container" part="container">
        <div class="layer-before">
          <slot name="before"></slot>
        </div>
        <div class="layer-after">
          <slot name="after"></slot>
        </div>
        <span class="label label-before" part="before-label"></span>
        <span class="label label-after" part="after-label"></span>
        <div class="divider" part="divider" aria-hidden="true"></div>
        <button
          type="button"
          class="handle"
          part="handle"
          role="slider"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="50"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="8 7 3 12 8 17"></polyline>
            <polyline points="16 7 21 12 16 17"></polyline>
          </svg>
        </button>
        <button type="button" class="expand-btn" part="expand-button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="15 3 21 3 21 9"></polyline>
            <polyline points="9 21 3 21 3 15"></polyline>
            <line x1="21" y1="3" x2="14" y2="10"></line>
            <line x1="3" y1="21" x2="10" y2="14"></line>
          </svg>
        </button>
      </div>
    `;

    this._container = shadow.querySelector('.container') as HTMLDivElement;
    this._handle = shadow.querySelector('.handle') as HTMLButtonElement;
    this._beforeLabelEl = shadow.querySelector('.label-before') as HTMLSpanElement;
    this._afterLabelEl = shadow.querySelector('.label-after') as HTMLSpanElement;
    this._expandBtn = shadow.querySelector('.expand-btn') as HTMLButtonElement;

    this.bindEvents();
  }

  connectedCallback(): void {
    if (!this.hasAttribute('value')) {
      this.syncValue(this._value, false);
    } else {
      const parsed = Number(this.getAttribute('value'));
      this.syncValue(Number.isFinite(parsed) ? parsed : 50, false);
    }
    this.syncLabels();
    this.syncOrientation();
    this.syncDisabled();
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'value') {
      const parsed = Number(newValue);
      this.syncValue(Number.isFinite(parsed) ? parsed : 50, false);
    } else if (name === 'before-label' || name === 'after-label' || name === 'lang') {
      this.syncLabels();
      this.syncValueText();
    } else if (name === 'orientation') {
      this.syncOrientation();
    } else if (name === 'disabled') {
      this.syncDisabled();
    }
  }

  get value(): number {
    return this._value;
  }

  set value(val: number) {
    this.syncValue(val, true);
  }

  get orientation(): CompareOrientation {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set orientation(val: CompareOrientation) {
    this.setAttribute('orientation', val);
  }

  get theme(): MediaTheme {
    const t = this.getAttribute('theme');
    return t === 'light' || t === 'dark' ? t : 'auto';
  }

  set theme(val: MediaTheme) {
    this.setAttribute('theme', val);
  }

  get beforeLabel(): string {
    return this.getAttribute('before-label') ?? getMessages(this.langMode).before;
  }

  set beforeLabel(val: string) {
    this.setAttribute('before-label', val);
  }

  get afterLabel(): string {
    return this.getAttribute('after-label') ?? getMessages(this.langMode).after;
  }

  set afterLabel(val: string) {
    this.setAttribute('after-label', val);
  }

  get expandable(): boolean {
    return this.hasAttribute('expandable');
  }

  set expandable(val: boolean) {
    this.toggleAttribute('expandable', Boolean(val));
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled');
  }

  set disabled(val: boolean) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get step(): number {
    const s = Number(this.getAttribute('step'));
    return Number.isFinite(s) && s > 0 ? s : 2;
  }

  set step(val: number) {
    this.setAttribute('step', String(val));
  }

  private get langMode(): MediaLang {
    const l = this.getAttribute('lang');
    return l === 'ja' || l === 'en' ? l : 'auto';
  }

  private clamp(val: number): number {
    return Math.min(100, Math.max(0, Math.round(val * 100) / 100));
  }

  private syncValue(next: number, emit: boolean): void {
    const clamped = this.clamp(Number.isFinite(next) ? next : 50);
    const changed = clamped !== this._value;
    this._value = clamped;
    this.style.setProperty('--ic-pos', `${clamped}%`);
    this._handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    this.syncValueText();

    if (emit && changed) {
      this.dispatchEvent(
        new CustomEvent<CompareChangeDetail>('loupe-compare-change', {
          detail: { value: clamped },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private syncLabels(): void {
    const msgs = getMessages(this.langMode);
    this._beforeLabelEl.textContent = this.getAttribute('before-label') ?? msgs.before;
    this._afterLabelEl.textContent = this.getAttribute('after-label') ?? msgs.after;
    this._handle.setAttribute('aria-label', msgs.sliderLabel);
    this._expandBtn.setAttribute('aria-label', msgs.expandLabel);
    this._expandBtn.title = msgs.expandLabel;
  }

  private syncOrientation(): void {
    this._handle.setAttribute('aria-orientation', this.orientation);
  }

  private syncDisabled(): void {
    const isDisabled = this.disabled;
    this._handle.disabled = isDisabled;
    this._handle.setAttribute('aria-disabled', String(isDisabled));
    this._expandBtn.disabled = isDisabled;
  }

  private syncValueText(): void {
    const pct = Math.round(this._value);
    this._handle.setAttribute(
      'aria-valuetext',
      `${this.beforeLabel} ${pct}% / ${this.afterLabel} ${100 - pct}%`,
    );
  }

  private updateFromPointer(clientX: number, clientY: number): void {
    const rect = this._container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const ratio =
      this.orientation === 'vertical'
        ? (clientY - rect.top) / rect.height
        : (clientX - rect.left) / rect.width;

    this.syncValue(ratio * 100, true);
  }

  private getSlotImageSrc(slotName: 'before' | 'after'): string {
    const slot = this.shadowRoot?.querySelector(
      `slot[name="${slotName}"]`,
    ) as HTMLSlotElement | null;
    if (!slot) return '';
    const assigned = slot.assignedElements({ flatten: true });
    for (const el of assigned) {
      if (el instanceof HTMLImageElement) return el.currentSrc || el.src;
      const img = el.querySelector('img');
      if (img) return img.currentSrc || img.src;
    }
    return '';
  }

  private bindEvents(): void {
    this._container.addEventListener('pointerdown', (e: PointerEvent) => {
      if (this.disabled) return;
      if ((e.target as HTMLElement | null)?.closest('.expand-btn')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      this._dragging = true;
      this._container.setPointerCapture?.(e.pointerId);
      this.updateFromPointer(e.clientX, e.clientY);
    });

    this._container.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.disabled || !this._dragging) return;
      this.updateFromPointer(e.clientX, e.clientY);
    });

    const stopDrag = (e: PointerEvent) => {
      if (!this._dragging) return;
      this._dragging = false;
      try {
        this._container.releasePointerCapture?.(e.pointerId);
      } catch {
        // ignore if not captured
      }
    };

    this._container.addEventListener('pointerup', stopDrag);
    this._container.addEventListener('pointercancel', stopDrag);

    this._handle.addEventListener('keydown', (e: KeyboardEvent) => {
      if (this.disabled) return;
      const stepSize = e.shiftKey ? this.step * 5 : this.step;
      let next: number | null = null;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = this._value - stepSize;
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = this._value + stepSize;
      } else if (e.key === 'Home') {
        next = 0;
      } else if (e.key === 'End') {
        next = 100;
      } else if (e.key === 'PageDown') {
        next = this._value - stepSize * 5;
      } else if (e.key === 'PageUp') {
        next = this._value + stepSize * 5;
      }

      if (next !== null) {
        e.preventDefault();
        this.syncValue(next, true);
      }
    });

    this._expandBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      const detail: CompareExpandDetail = {
        beforeSrc: this.getSlotImageSrc('before'),
        afterSrc: this.getSlotImageSrc('after'),
        beforeLabel: this.beforeLabel,
        afterLabel: this.afterLabel,
        value: this._value,
        orientation: this.orientation,
      };
      this.dispatchEvent(
        new CustomEvent<CompareExpandDetail>('loupe-expand', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    });
  }
}
