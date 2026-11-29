import type { MediaLang } from './types';

export interface MediaKitMessages {
  before: string;
  after: string;
  sliderLabel: string;
  expandLabel: string;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
  zoomResetLabel: string;
  emptyMessage: string;
  lightboxLabel: string;
  thumbsLabel: string;
}

const MESSAGES: Record<'ja' | 'en', MediaKitMessages> = {
  ja: {
    before: 'Before',
    after: 'After',
    sliderLabel: '画像比較スライダー',
    expandLabel: '拡大表示',
    closeLabel: '閉じる',
    prevLabel: '前の画像',
    nextLabel: '次の画像',
    zoomInLabel: '拡大',
    zoomOutLabel: '縮小',
    zoomResetLabel: '等倍に戻す',
    emptyMessage: '表示するメディアがありません',
    lightboxLabel: 'メディアライトボックス',
    thumbsLabel: 'サムネイル一覧',
  },
  en: {
    before: 'Before',
    after: 'After',
    sliderLabel: 'Image comparison slider',
    expandLabel: 'Expand',
    closeLabel: 'Close',
    prevLabel: 'Previous image',
    nextLabel: 'Next image',
    zoomInLabel: 'Zoom in',
    zoomOutLabel: 'Zoom out',
    zoomResetLabel: 'Reset zoom',
    emptyMessage: 'No media items to display',
    lightboxLabel: 'Media lightbox',
    thumbsLabel: 'Thumbnails',
  },
};

export function resolveLang(langAttr: MediaLang | null | undefined): 'ja' | 'en' {
  if (langAttr === 'ja' || langAttr === 'en') return langAttr;
  if (typeof document !== 'undefined') {
    const docLang = document.documentElement.lang?.toLowerCase() ?? '';
    if (docLang.startsWith('ja')) return 'ja';
  }
  if (typeof navigator !== 'undefined') {
    if (navigator.language?.toLowerCase().startsWith('ja')) return 'ja';
  }
  return 'en';
}

export function getMessages(langAttr: MediaLang | null | undefined): MediaKitMessages {
  return MESSAGES[resolveLang(langAttr)];
}
