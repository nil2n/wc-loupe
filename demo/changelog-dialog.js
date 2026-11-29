import { APP_VERSION, CATEGORY_LABELS, CATEGORY_ORDER, CHANGELOG } from './changelog.js';

function createChangelogDialog() {
  const dialog = document.createElement('dialog');
  dialog.id = 'changelog-dialog';
  dialog.className = 'changelog-dialog';
  dialog.setAttribute('aria-labelledby', 'changelog-dialog-title');

  const header = document.createElement('header');
  header.className = 'changelog-dialog-header';

  const heading = document.createElement('div');
  const title = document.createElement('h2');
  title.id = 'changelog-dialog-title';
  title.className = 'changelog-dialog-title';
  title.textContent = '改定歴';

  const subtitle = document.createElement('p');
  subtitle.className = 'changelog-dialog-subtitle';
  subtitle.textContent = '@nil2n/loupe のバージョン履歴と主な変更点';
  heading.append(title, subtitle);

  const closeIconBtn = document.createElement('button');
  closeIconBtn.type = 'button';
  closeIconBtn.className = 'changelog-close';
  closeIconBtn.setAttribute('aria-label', '改定歴を閉じる');
  closeIconBtn.textContent = '×';
  closeIconBtn.addEventListener('click', () => dialog.close());
  header.append(heading, closeIconBtn);

  const body = document.createElement('div');
  body.className = 'changelog-dialog-body';
  for (const release of CHANGELOG) {
    const article = document.createElement('article');
    article.className = 'changelog-release';

    const meta = document.createElement('div');
    meta.className = 'changelog-release-head';
    const ver = document.createElement('span');
    ver.className = 'changelog-release-version';
    ver.textContent = `v${release.version}`;
    const date = document.createElement('time');
    date.dateTime = release.date;
    date.textContent = release.date;
    meta.append(ver, date);

    const relTitle = document.createElement('h3');
    relTitle.className = 'changelog-release-title';
    relTitle.textContent = release.title;

    const summary = document.createElement('p');
    summary.className = 'changelog-release-summary';
    summary.textContent = release.summary;

    article.append(meta, relTitle, summary);

    for (const category of CATEGORY_ORDER) {
      const items = release.changes.filter((item) => item.category === category);
      if (items.length === 0) {
        continue;
      }
      const catHeading = document.createElement('h4');
      catHeading.className = 'changelog-cat-heading';
      catHeading.textContent = CATEGORY_LABELS[category];

      const list = document.createElement('ul');
      list.className = 'changelog-list';
      for (const item of items) {
        const li = document.createElement('li');
        li.textContent = item.text;
        list.append(li);
      }
      article.append(catHeading, list);
    }

    body.append(article);
  }

  const footer = document.createElement('footer');
  footer.className = 'changelog-dialog-footer';
  const current = document.createElement('span');
  current.textContent = `現在のバージョン: v${APP_VERSION}`;
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'changelog-dismiss';
  closeBtn.textContent = '閉じる';
  closeBtn.addEventListener('click', () => dialog.close());
  footer.append(current, closeBtn);

  dialog.append(header, body, footer);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
  document.body.append(dialog);
  return dialog;
}

function initChangelog() {
  const triggers = document.querySelectorAll('[data-changelog-open]');
  if (triggers.length === 0) {
    return;
  }
  let dialog = null;
  let lastTrigger = null;
  let prevOverflow = '';

  for (const btn of triggers) {
    btn.addEventListener('click', () => {
      if (!dialog) {
        dialog = createChangelogDialog();
        dialog.addEventListener('close', () => {
          document.documentElement.style.overflow = prevOverflow;
          if (lastTrigger instanceof HTMLElement) {
            lastTrigger.focus();
          }
        });
      }
      lastTrigger = btn;
      if (!dialog.open) {
        prevOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        dialog.showModal();
      }
    });
  }
}

initChangelog();
