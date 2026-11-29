import { afterEach, describe, expect, it } from 'vite-plus/test';
import '../index';
import type { CompareChangeDetail, CompareExpandDetail, LoupeCompareElement } from '../index';

describe('<loupe-compare>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('registers custom element and initializes default value', () => {
    const el = document.createElement('loupe-compare') as LoupeCompareElement;
    document.body.appendChild(el);

    expect(customElements.get('loupe-compare')).toBeDefined();
    expect(el.value).toBe(50);
    expect(el.orientation).toBe('horizontal');
    expect(el.style.getPropertyValue('--ic-pos')).toBe('50%');
  });

  it('clamps value between 0 and 100 and emits loupe-compare-change', () => {
    const el = document.createElement('loupe-compare') as LoupeCompareElement;
    document.body.appendChild(el);

    const changes: number[] = [];
    el.addEventListener('loupe-compare-change', (e) => {
      changes.push((e as CustomEvent<CompareChangeDetail>).detail.value);
    });

    el.value = 140;
    expect(el.value).toBe(100);
    el.value = -20;
    expect(el.value).toBe(0);
    expect(changes).toEqual([100, 0]);
  });

  it('responds to keyboard navigation on slider handle', () => {
    const el = document.createElement('loupe-compare') as LoupeCompareElement;
    el.setAttribute('value', '50');
    el.setAttribute('step', '5');
    document.body.appendChild(el);

    const handle = el.shadowRoot?.querySelector('.handle') as HTMLButtonElement;
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(el.value).toBe(55);

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(el.value).toBe(0);

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(el.value).toBe(100);
  });

  it('dispatches loupe-expand when expand button is clicked', () => {
    const el = document.createElement('loupe-compare') as LoupeCompareElement;
    el.setAttribute('expandable', '');
    el.setAttribute('before-label', 'Day');
    el.setAttribute('after-label', 'Night');
    el.innerHTML = `
      <img slot="before" src="https://example.com/day.jpg" alt="Day" />
      <img slot="after" src="https://example.com/night.jpg" alt="Night" />
    `;
    document.body.appendChild(el);

    let detail: CompareExpandDetail | null = null;
    el.addEventListener('loupe-expand', (e) => {
      detail = (e as CustomEvent<CompareExpandDetail>).detail;
    });

    const expandBtn = el.shadowRoot?.querySelector('.expand-btn') as HTMLButtonElement;
    expandBtn.click();

    expect(detail).not.toBeNull();
    expect(detail!.beforeLabel).toBe('Day');
    expect(detail!.afterLabel).toBe('Night');
    expect(detail!.value).toBe(50);
  });

  it('syncs aria-valuetext and disabled state for accessibility', () => {
    const el = document.createElement('loupe-compare') as LoupeCompareElement;
    el.setAttribute('before-label', 'Day');
    el.setAttribute('after-label', 'Night');
    el.setAttribute('value', '40');
    document.body.appendChild(el);

    const handle = el.shadowRoot?.querySelector('.handle') as HTMLButtonElement;
    expect(handle.getAttribute('aria-valuetext')).toBe('Day 40% / Night 60%');

    el.disabled = true;
    expect(handle.disabled).toBe(true);
    expect(handle.getAttribute('aria-disabled')).toBe('true');
  });
});
