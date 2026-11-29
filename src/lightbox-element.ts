import { getMessages } from './i18n';
import { LIGHTBOX_STYLES } from './lightbox-styles';
import type {
  CompareExpandDetail,
  LightboxChangeDetail,
  LightboxItem,
  MediaLang,
  MediaTheme,
} from './types';

export class LoupeBoxElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['open', 'index', 'loop', 'theme', 'max-zoom', 'selector', 'lang'];
  }

  private _items: LightboxItem[] = [];
  private _index = 0;
  private _zoom = 1;
  private _panX = 0;
  private _panY = 0;
  private _panning = false;
  private _panStartX = 0;
  private _panStartY = 0;
  private _swipeStartX: number | null = null;
  private _scrollLocked = false;
  private _prevHtmlOverflow = '';
  private _returnFocusEl: HTMLElement | null = null;
  private _boundDelegatedClick: ((e: Event) => void) | null = null;
  private _boundCompareExpand: ((e: Event) => void) | null = null;

  private _dialog!: HTMLDialogElement;
  private _counterEl!: HTMLSpanElement;
  private _stageEl!: HTMLDivElement;
  private _mediaWrap!: HTMLDivElement;
  private _captionEl!: HTMLDivElement;
  private _thumbsEl!: HTMLDivElement;
  private _prevBtn!: HTMLButtonElement;
  private _nextBtn!: HTMLButtonElement;
  private _zoomInBtn!: HTMLButtonElement;
  private _zoomOutBtn!: HTMLButtonElement;
  private _zoomResetBtn!: HTMLButtonElement;
  private _closeBtn!: HTMLButtonElement;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>${LIGHTBOX_STYLES}</style>
      <dialog part="dialog" aria-modal="true">
        <div class="shell">
          <div class="toolbar" part="toolbar">
            <span class="counter" part="counter" aria-live="polite" aria-atomic="true">0 / 0</span>
            <div class="actions">
              <button type="button" class="icon-btn" data-action="zoom-out">−</button>
              <button type="button" class="icon-btn" data-action="zoom-reset">100%</button>
              <button type="button" class="icon-btn" data-action="zoom-in">+</button>
              <button type="button" class="icon-btn" part="close-button" data-action="close">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
          <div class="stage" part="stage">
            <button type="button" class="nav-btn prev" part="prev-button" data-action="prev">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <div class="media-wrap"></div>
            <button type="button" class="nav-btn next" part="next-button" data-action="next">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
          <div class="caption" part="caption" aria-live="polite"></div>
          <div class="thumbs" part="thumbs" role="group"></div>
        </div>
      </dialog>
    `;

    this._dialog = shadow.querySelector('dialog') as HTMLDialogElement;
    this._counterEl = shadow.querySelector('.counter') as HTMLSpanElement;
    this._stageEl = shadow.querySelector('.stage') as HTMLDivElement;
    this._mediaWrap = shadow.querySelector('.media-wrap') as HTMLDivElement;
    this._captionEl = shadow.querySelector('.caption') as HTMLDivElement;
    this._thumbsEl = shadow.querySelector('.thumbs') as HTMLDivElement;
    this._prevBtn = shadow.querySelector('[data-action="prev"]') as HTMLButtonElement;
    this._nextBtn = shadow.querySelector('[data-action="next"]') as HTMLButtonElement;
    this._zoomOutBtn = shadow.querySelector('[data-action="zoom-out"]') as HTMLButtonElement;
    this._zoomResetBtn = shadow.querySelector('[data-action="zoom-reset"]') as HTMLButtonElement;
    this._zoomInBtn = shadow.querySelector('[data-action="zoom-in"]') as HTMLButtonElement;
    this._closeBtn = shadow.querySelector('[data-action="close"]') as HTMLButtonElement;

    this.bindEvents();
  }

  connectedCallback(): void {
    this.syncLabels();
    this.setupAutoBind();
    if (this.hasAttribute('open') && !this._dialog.open) {
      this.show();
    }
  }

  disconnectedCallback(): void {
    this.unlockPageScroll();
    this.teardownAutoBind();
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'open') {
      if (this.hasAttribute('open')) {
        if (!this._dialog.open) this.show();
      } else if (this._dialog.open) {
        this._dialog.close();
      }
    } else if (name === 'index') {
      const idx = Number(newValue);
      if (Number.isFinite(idx)) {
        this.goTo(idx, false);
      }
    } else if (name === 'selector') {
      this.setupAutoBind();
    } else if (name === 'lang') {
      this.syncLabels();
      this.renderCurrentItem();
    }
  }

  get items(): LightboxItem[] {
    return this._items;
  }

  set items(val: LightboxItem[]) {
    this._items = Array.isArray(val) ? val : [];
    this._index = Math.min(this._index, Math.max(0, this._items.length - 1));
    if (this._dialog.open) {
      this.renderCurrentItem();
      this.renderThumbs();
    }
  }

  get index(): number {
    return this._index;
  }

  set index(val: number) {
    this.goTo(val, true);
  }

  get open(): boolean {
    return this._dialog.open;
  }

  set open(val: boolean) {
    if (val) {
      this.show();
    } else {
      this.close();
    }
  }

  get loop(): boolean {
    return this.getAttribute('loop') !== 'false';
  }

  set loop(val: boolean) {
    this.setAttribute('loop', val ? 'true' : 'false');
  }

  get theme(): MediaTheme {
    const t = this.getAttribute('theme');
    return t === 'light' || t === 'dark' ? t : 'auto';
  }

  set theme(val: MediaTheme) {
    this.setAttribute('theme', val);
  }

  get maxZoom(): number {
    const z = Number(this.getAttribute('max-zoom'));
    return Number.isFinite(z) && z >= 1 ? z : 4;
  }

  set maxZoom(val: number) {
    this.setAttribute('max-zoom', String(val));
  }

  private get langMode(): MediaLang {
    const l = this.getAttribute('lang');
    return l === 'ja' || l === 'en' ? l : 'auto';
  }

  openAt(index: number, items?: LightboxItem[]): void {
    if (items) {
      this._items = items;
    }
    this._index = Math.max(0, Math.min(index, Math.max(0, this._items.length - 1)));
    this.show();
  }

  openCompare(detail: CompareExpandDetail): void {
    this.openAt(0, [
      {
        type: 'compare',
        beforeSrc: detail.beforeSrc,
        afterSrc: detail.afterSrc,
        beforeLabel: detail.beforeLabel,
        afterLabel: detail.afterLabel,
        orientation: detail.orientation,
        value: detail.value,
        caption: `${detail.beforeLabel} / ${detail.afterLabel}`,
      },
    ]);
  }

  show(): void {
    if (!this._dialog.open) {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        this._returnFocusEl = document.activeElement;
      }
      if (typeof this._dialog.showModal === 'function') {
        this._dialog.showModal();
      } else {
        this._dialog.setAttribute('open', '');
      }
      this.setAttribute('open', '');
    }
    this.lockPageScroll();
    this.resetZoom();
    this.renderCurrentItem();
    this.renderThumbs();
    this.dispatchEvent(new CustomEvent('loupe-open', { bubbles: true, composed: true }));
  }

  close(): void {
    if (this._dialog.open) {
      this._dialog.close();
    }
    this.unlockPageScroll();
    this.restoreFocus();
    this.removeAttribute('open');
  }

  private restoreFocus(): void {
    const target = this._returnFocusEl;
    this._returnFocusEl = null;
    if (target && target.isConnected) {
      target.focus();
    }
  }

  private lockPageScroll(): void {
    if (this._scrollLocked || typeof document === 'undefined') return;
    const html = document.documentElement;
    this._prevHtmlOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    this._scrollLocked = true;
  }

  private unlockPageScroll(): void {
    if (!this._scrollLocked || typeof document === 'undefined') return;
    document.documentElement.style.overflow = this._prevHtmlOverflow;
    this._scrollLocked = false;
  }

  prev(): void {
    if (this._items.length <= 1) return;
    if (this._index > 0) {
      this.goTo(this._index - 1, true);
    } else if (this.loop) {
      this.goTo(this._items.length - 1, true);
    }
  }

  next(): void {
    if (this._items.length <= 1) return;
    if (this._index < this._items.length - 1) {
      this.goTo(this._index + 1, true);
    } else if (this.loop) {
      this.goTo(0, true);
    }
  }

  goTo(index: number, emit = true): void {
    if (this._items.length === 0) return;
    const clamped = Math.max(0, Math.min(index, this._items.length - 1));
    const item = this._items[clamped];
    if (!item) return;

    this._index = clamped;
    this.resetZoom();
    this.renderCurrentItem();
    this.updateThumbSelection();

    if (emit) {
      this.dispatchEvent(
        new CustomEvent<LightboxChangeDetail>('loupe-change', {
          detail: { index: clamped, item },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  setZoom(nextZoom: number): void {
    const clamped = Math.min(this.maxZoom, Math.max(1, Math.round(nextZoom * 100) / 100));
    this._zoom = clamped;
    if (clamped === 1) {
      this._panX = 0;
      this._panY = 0;
    }
    this.applyTransform();
  }

  resetZoom(): void {
    this._zoom = 1;
    this._panX = 0;
    this._panY = 0;
    this.applyTransform();
  }

  private applyTransform(): void {
    this._mediaWrap.style.transform = `translate3d(${this._panX}px, ${this._panY}px, 0) scale(${this._zoom})`;
    this._mediaWrap.classList.toggle('zoomed', this._zoom > 1);
    this._zoomResetBtn.textContent = `${Math.round(this._zoom * 100)}%`;
    this._zoomOutBtn.disabled = this._zoom <= 1;
    this._zoomInBtn.disabled = this._zoom >= this.maxZoom;
  }

  private syncLabels(): void {
    const msgs = getMessages(this.langMode);
    this._dialog.setAttribute('aria-label', msgs.lightboxLabel);
    this._thumbsEl.setAttribute('aria-label', msgs.thumbsLabel);
    this._closeBtn.setAttribute('aria-label', msgs.closeLabel);
    this._prevBtn.setAttribute('aria-label', msgs.prevLabel);
    this._nextBtn.setAttribute('aria-label', msgs.nextLabel);
    this._zoomInBtn.setAttribute('aria-label', msgs.zoomInLabel);
    this._zoomOutBtn.setAttribute('aria-label', msgs.zoomOutLabel);
    this._zoomResetBtn.setAttribute('aria-label', msgs.zoomResetLabel);
  }

  private renderCurrentItem(): void {
    const total = this._items.length;
    const msgs = getMessages(this.langMode);
    this._counterEl.textContent = total > 0 ? `${this._index + 1} / ${total}` : '0 / 0';

    const canNav = total > 1;
    this._prevBtn.hidden = !canNav;
    this._nextBtn.hidden = !canNav;
    this._prevBtn.disabled = !canNav || (!this.loop && this._index === 0);
    this._nextBtn.disabled = !canNav || (!this.loop && this._index === total - 1);

    this._mediaWrap.innerHTML = '';

    const item = this._items[this._index];
    if (!item) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = msgs.emptyMessage;
      this._mediaWrap.appendChild(empty);
      this._captionEl.textContent = '';
      this._zoomInBtn.disabled = true;
      this._zoomOutBtn.disabled = true;
      this._zoomResetBtn.disabled = true;
      return;
    }

    this._captionEl.textContent = item.caption ?? '';

    if (item.type === 'compare') {
      this._zoomInBtn.disabled = true;
      this._zoomOutBtn.disabled = true;
      this._zoomResetBtn.disabled = true;

      const cmp = document.createElement('loupe-compare');
      cmp.className = 'stage-compare';
      cmp.setAttribute('value', String(item.value ?? 50));
      cmp.setAttribute('orientation', item.orientation ?? 'horizontal');
      if (item.beforeLabel) cmp.setAttribute('before-label', item.beforeLabel);
      if (item.afterLabel) cmp.setAttribute('after-label', item.afterLabel);
      cmp.setAttribute('theme', this.theme);

      const beforeImg = document.createElement('img');
      beforeImg.slot = 'before';
      beforeImg.src = item.beforeSrc;
      beforeImg.alt = item.beforeLabel ?? msgs.before;

      const afterImg = document.createElement('img');
      afterImg.slot = 'after';
      afterImg.src = item.afterSrc;
      afterImg.alt = item.afterLabel ?? msgs.after;

      cmp.appendChild(beforeImg);
      cmp.appendChild(afterImg);
      this._mediaWrap.appendChild(cmp);
    } else {
      this._zoomResetBtn.disabled = false;
      this.applyTransform();

      const img = document.createElement('img');
      img.className = 'stage-img';
      img.src = item.src;
      img.alt = item.alt ?? item.caption ?? '';
      this._mediaWrap.appendChild(img);
    }
  }

  private renderThumbs(): void {
    this._thumbsEl.innerHTML = '';
    if (this._items.length <= 1) {
      this._thumbsEl.hidden = true;
      return;
    }

    this._thumbsEl.hidden = false;
    this._items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn';
      btn.setAttribute('aria-current', idx === this._index ? 'true' : 'false');
      btn.setAttribute('aria-label', item.caption || `Item ${idx + 1}`);

      const img = document.createElement('img');
      img.src = item.thumb ?? (item.type === 'compare' ? item.afterSrc : item.src);
      img.alt = '';
      btn.appendChild(img);

      btn.addEventListener('click', () => this.goTo(idx, true));
      this._thumbsEl.appendChild(btn);
    });
  }

  private updateThumbSelection(): void {
    const btns = this._thumbsEl.querySelectorAll('.thumb-btn');
    btns.forEach((btn, idx) => {
      btn.setAttribute('aria-current', idx === this._index ? 'true' : 'false');
    });
  }

  private setupAutoBind(): void {
    this.teardownAutoBind();
    if (typeof document === 'undefined') return;

    const selector = this.getAttribute('selector') || '[data-loupe]';
    this._boundDelegatedClick = (e: Event) => {
      const target = (e.target as HTMLElement | null)?.closest(selector) as HTMLElement | null;
      if (!target) return;

      e.preventDefault();
      const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
      const items: LightboxItem[] = elements.map((el) => {
        const href = el.getAttribute('href') || el.getAttribute('data-src');
        const img = el instanceof HTMLImageElement ? el : el.querySelector('img');
        const src = href || img?.currentSrc || img?.src || '';
        const caption =
          el.getAttribute('data-caption') || el.getAttribute('title') || img?.alt || '';
        return {
          src,
          alt: img?.alt ?? caption,
          caption,
          thumb: img?.currentSrc || img?.src || src,
        };
      });

      const clickedIdx = Math.max(0, elements.indexOf(target));
      this.openAt(clickedIdx, items);
    };

    this._boundCompareExpand = (e: Event) => {
      const custom = e as CustomEvent<CompareExpandDetail>;
      if (custom.defaultPrevented) return;
      this.openCompare(custom.detail);
    };

    document.addEventListener('click', this._boundDelegatedClick);
    document.addEventListener('loupe-expand', this._boundCompareExpand);
  }

  private teardownAutoBind(): void {
    if (typeof document === 'undefined') return;
    if (this._boundDelegatedClick) {
      document.removeEventListener('click', this._boundDelegatedClick);
      this._boundDelegatedClick = null;
    }
    if (this._boundCompareExpand) {
      document.removeEventListener('loupe-expand', this._boundCompareExpand);
      this._boundCompareExpand = null;
    }
  }

  private bindEvents(): void {
    this._closeBtn.addEventListener('click', () => this.close());
    this._prevBtn.addEventListener('click', () => this.prev());
    this._nextBtn.addEventListener('click', () => this.next());
    this._zoomInBtn.addEventListener('click', () => this.setZoom(this._zoom + 0.5));
    this._zoomOutBtn.addEventListener('click', () => this.setZoom(this._zoom - 0.5));
    this._zoomResetBtn.addEventListener('click', () => this.resetZoom());

    this._dialog.addEventListener('close', () => {
      this.unlockPageScroll();
      this.restoreFocus();
      this.removeAttribute('open');
      this.dispatchEvent(new CustomEvent('loupe-close', { bubbles: true, composed: true }));
    });

    this._dialog.addEventListener('click', (e: MouseEvent) => {
      if (e.target === this._dialog || e.target === this._stageEl) {
        this.close();
      }
    });

    this._dialog.addEventListener('keydown', (e: KeyboardEvent) => {
      const fromCompare = e
        .composedPath()
        .some((node) => node instanceof HTMLElement && node.tagName === 'LOUPE-COMPARE');
      if (fromCompare && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.next();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        this.setZoom(this._zoom + 0.5);
      } else if (e.key === '-') {
        e.preventDefault();
        this.setZoom(this._zoom - 0.5);
      } else if (e.key === '0') {
        e.preventDefault();
        this.resetZoom();
      }
    });

    this._stageEl.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        const current = this._items[this._index];
        if (!current || current.type === 'compare') return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        this.setZoom(this._zoom + delta);
      },
      { passive: false },
    );

    this._mediaWrap.addEventListener('dblclick', () => {
      const current = this._items[this._index];
      if (!current || current.type === 'compare') return;
      this.setZoom(this._zoom > 1 ? 1 : 2.2);
    });

    this._mediaWrap.addEventListener('pointerdown', (e: PointerEvent) => {
      const current = this._items[this._index];
      if (!current || current.type === 'compare') return;

      if (this._zoom > 1) {
        this._panning = true;
        this._panStartX = e.clientX - this._panX;
        this._panStartY = e.clientY - this._panY;
        this._mediaWrap.classList.add('panning');
        this._mediaWrap.setPointerCapture?.(e.pointerId);
      } else {
        this._swipeStartX = e.clientX;
      }
    });

    this._mediaWrap.addEventListener('pointermove', (e: PointerEvent) => {
      if (!this._panning) return;
      this._panX = e.clientX - this._panStartX;
      this._panY = e.clientY - this._panStartY;
      this.applyTransform();
    });

    const stopPanOrSwipe = (e: PointerEvent) => {
      if (this._panning) {
        this._panning = false;
        this._mediaWrap.classList.remove('panning');
        try {
          this._mediaWrap.releasePointerCapture?.(e.pointerId);
        } catch {
          // ignore
        }
      } else if (this._swipeStartX !== null) {
        const dx = e.clientX - this._swipeStartX;
        this._swipeStartX = null;
        if (Math.abs(dx) > 50) {
          if (dx > 0) this.prev();
          else this.next();
        }
      }
    };

    this._mediaWrap.addEventListener('pointerup', stopPanOrSwipe);
    this._mediaWrap.addEventListener('pointercancel', stopPanOrSwipe);
  }
}
