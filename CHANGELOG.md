# 改定歴 (Changelog)

`@nil2n/loupe` のリリース履歴と主な変更点をまとめています。デモページ上部のバージョン表示（`v0.0.1`）から開ける改定歴ダイアログと同期しています。

## [v0.0.1] - 2026-11-29

**初回リリース**

依存ゼロの Before/After 画像比較スライダー（`<loupe-compare>`）と Top-Layer ライトボックス（`<loupe-box>`）を公開しました。

### 追加

- 横・縦方向（`horizontal` / `vertical`）の Before/After 比較とキーボード操作に対応した `<loupe-compare>` を実装。
- ネイティブ `<dialog>` による Top-Layer ライトボックス（ズーム・パン・ギャラリー移動対応）`<loupe-box>` を実装。
- 記事内レイアウトからライトボックスへシームレスに拡大できる `expandable` 属性と CSS 変数・テーマ切替に対応。
