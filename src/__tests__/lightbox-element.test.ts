import { afterEach, describe, expect, it } from 'vite-plus/test';
import '../index';
import type { LightboxChangeDetail, LoupeBoxElement } from '../index';

describe('<loupe-box>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('opens at specified index and navigates with loop', () => {
    const lb = document.createElement('loupe-box') as LoupeBoxElement;
    document.body.appendChild(lb);

    const changes: number[] = [];
    lb.addEventListener('loupe-change', (e) => {
      changes.push((e as CustomEvent<LightboxChangeDetail>).detail.index);
    });

    lb.openAt(0, [
      { src: 'https://example.com/1.jpg', caption: 'One' },
      { src: 'https://example.com/2.jpg', caption: 'Two' },
    ]);

    expect(lb.open).toBe(true);
    expect(lb.index).toBe(0);

    lb.next();
    expect(lb.index).toBe(1);

    lb.next();
    expect(lb.index).toBe(0);

    lb.prev();
    expect(lb.index).toBe(1);
    expect(changes).toEqual([1, 0, 1]);
  });

  it('clamps zoom within 1 and maxZoom', () => {
    const lb = document.createElement('loupe-box') as LoupeBoxElement;
    lb.setAttribute('max-zoom', '3');
    document.body.appendChild(lb);

    lb.openAt(0, [{ src: 'https://example.com/1.jpg' }]);
    lb.setZoom(5);

    const resetBtn = lb.shadowRoot?.querySelector('[data-action="zoom-reset"]');
    expect(resetBtn?.textContent).toBe('300%');

    lb.resetZoom();
    expect(resetBtn?.textContent).toBe('100%');
  });

  it('opens compare item when loupe-expand bubbles up', () => {
    const lb = document.createElement('loupe-box') as LoupeBoxElement;
    document.body.appendChild(lb);

    document.dispatchEvent(
      new CustomEvent('loupe-expand', {
        detail: {
          beforeSrc: 'https://example.com/a.jpg',
          afterSrc: 'https://example.com/b.jpg',
          beforeLabel: 'Before',
          afterLabel: 'After',
          value: 40,
          orientation: 'horizontal',
        },
        bubbles: true,
        composed: true,
      }),
    );

    expect(lb.open).toBe(true);
    expect(lb.items.length).toBe(1);
    expect(lb.items[0]?.type).toBe('compare');
  });

  it('locks and restores document scroll when opening and closing', () => {
    const lb = document.createElement('loupe-box') as LoupeBoxElement;
    document.body.appendChild(lb);

    expect(document.documentElement.style.overflow).toBe('');
    lb.openAt(0, [{ src: 'https://example.com/1.jpg' }]);
    expect(document.documentElement.style.overflow).toBe('hidden');

    lb.close();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('sets dialog aria-label and restores focus to trigger on close', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open';
    document.body.appendChild(trigger);
    trigger.focus();

    const lb = document.createElement('loupe-box') as LoupeBoxElement;
    lb.setAttribute('lang', 'en');
    document.body.appendChild(lb);

    const dialog = lb.shadowRoot?.querySelector('dialog');
    expect(dialog?.getAttribute('aria-label')).toBe('Media lightbox');

    lb.openAt(0, [{ src: 'https://example.com/1.jpg' }]);
    lb.close();
    expect(document.activeElement).toBe(trigger);
  });
});
