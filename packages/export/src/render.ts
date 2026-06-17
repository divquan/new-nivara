import type { Block } from '@nivara/contracts';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderBlock(block: Block): string {
  switch (block.type) {
    case 'title':
      return `<h1 class="block-title">${escapeHtml(block.text)}</h1>`;

    case 'heading':
      return `<h2 class="block-heading">${escapeHtml(block.text)}</h2>`;

    case 'paragraph':
      return `<p class="block-paragraph">${escapeHtml(block.text)}</p>`;

    case 'bullets':
      return (
        `<ul class="block-bullets">\n` +
        block.items.map((item) => `  <li>${escapeHtml(item)}</li>`).join('\n') +
        `\n</ul>`
      );

    case 'numbered_list':
      return (
        `<ol class="block-numbered">\n` +
        block.items.map((item) => `  <li>${escapeHtml(item)}</li>`).join('\n') +
        `\n</ol>`
      );

    case 'quote': {
      let html = `<blockquote class="block-quote">\n  <p>${escapeHtml(block.text)}</p>\n`;
      if (block.attribution) {
        html += `  <footer>&mdash; ${escapeHtml(block.attribution)}</footer>\n`;
      }
      html += `</blockquote>`;
      return html;
    }

    case 'image':
      return (
        `<figure class="block-image">\n` +
        `  <img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" />\n` +
        `  <figcaption>${escapeHtml(block.alt)}</figcaption>\n` +
        `</figure>`
      );

    case 'table': {
      let html = `<table class="block-table">\n  <thead>\n    <tr>\n`;
      for (const h of block.headers) {
        html += `      <th>${escapeHtml(h)}</th>\n`;
      }
      html += `    </tr>\n  </thead>\n  <tbody>\n`;
      for (const row of block.rows) {
        html += `    <tr>\n`;
        for (const cell of row) {
          html += `      <td>${escapeHtml(cell)}</td>\n`;
        }
        html += `    </tr>\n`;
      }
      html += `  </tbody>\n</table>`;
      return html;
    }

    case 'chart':
      return (
        `<div class="block-chart">\n` +
        (block.title ? `  <div class="chart-title">${escapeHtml(block.title)}</div>\n` : '') +
        `  <div class="chart-data">[Chart: ${block.labels.length} labels, ${block.datasets.length} datasets]</div>\n` +
        `</div>`
      );

    case 'callout':
      return `<div class="block-callout">${escapeHtml(block.text)}</div>`;

    case 'divider':
      return `<hr class="block-divider" />`;
  }
}
