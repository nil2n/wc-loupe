export const APP_VERSION = '0.0.1';

export const CATEGORY_ORDER = ['added', 'changed', 'fixed'];

export const CATEGORY_LABELS = {
  added: '追加',
  changed: '変更',
  fixed: '修正',
};

export const CHANGELOG = [
  {
    version: '0.0.1',
    date: '2026-11-29',
    title: '初回リリース',
    summary:
      '依存ゼロの Before/After 画像比較スライダー（<loupe-compare>）と Top-Layer ライトボックス（<loupe-box>）を公開しました。',
    changes: [
      {
        category: 'added',
        text: '横・縦方向（horizontal / vertical）の Before/After 比較とキーボード操作に対応した <loupe-compare> を実装。',
      },
      {
        category: 'added',
        text: 'ネイティブ <dialog> による Top-Layer ライトボックス（ズーム・パン・ギャラリー移動対応）<loupe-box> を実装。',
      },
      {
        category: 'added',
        text: '記事内レイアウトからライトボックスへシームレスに拡大できる expandable 属性と CSS 変数・テーマ切替に対応。',
      },
    ],
  },
];
