import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { getMessages, resolveLang } from '../i18n';

describe('i18n', () => {
  beforeEach(() => {
    document.documentElement.lang = '';
  });

  it('resolves explicit ja and en', () => {
    expect(resolveLang('ja')).toBe('ja');
    expect(resolveLang('en')).toBe('en');
  });

  it('resolves from documentElement.lang when auto', () => {
    document.documentElement.lang = 'ja-JP';
    expect(resolveLang('auto')).toBe('ja');
    expect(getMessages('auto').sliderLabel).toBe('画像比較スライダー');
  });

  it('returns English messages for en', () => {
    expect(getMessages('en').closeLabel).toBe('Close');
  });
});
