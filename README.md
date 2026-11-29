# @nil2n/loupe

Zero-dependency standalone Web Components for Before/After image comparison (`<loupe-compare>`) and Top-Layer image lightbox (`<loupe-box>`).

- **Demo & Reference**: https://nil2n.com/wc/loupe/

## Development

```bash
pnpm install
pnpm dev        # Start Vite+ dev server
pnpm check      # Format + Lint + TypeCheck (vp check)
pnpm test       # Run unit tests with happy-dom
pnpm build      # Build ESM, IIFE, and .d.ts into dist/
pnpm build:site # Build demo site into dist-site/wc/loupe/
```

## Quick Start

```html
<script type="module" src="./dist/loupe.js"></script>

<loupe-compare before-label="Before" after-label="After" expandable>
  <img slot="before" src="before.jpg" alt="Before" />
  <img slot="after" src="after.jpg" alt="After" />
</loupe-compare>

<a href="photo-large.jpg" data-loupe data-caption="Sample photo">
  <img src="photo-thumb.jpg" alt="Sample photo" />
</a>

<loupe-box selector="[data-loupe]"></loupe-box>
```
