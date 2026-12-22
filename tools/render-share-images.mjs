// Optional authoring tool. Only the finished JPEGs are needed by the static build.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { templates } from '../lab-assets/templates.mjs';

const assets = new URL('../lab-assets/', import.meta.url);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  async function savePreview(file, quality = 91) {
    const bytes = await page.screenshot({ type: 'jpeg', quality });
    if (bytes.length >= 600_000) throw Error(`Oversized image for ${file}`);
    await writeFile(new URL(file, assets), bytes);
  }
  await page.setContent(await readFile(new URL('./circuit-collection.svg', import.meta.url), 'utf8'));
  await page.addStyleTag({ content: 'body { margin: 0 } svg { display: block }' });
  await savePreview('circuit-collection.jpg', 87);

  // Let Chromium render the editor's own symbols and routed nets, entirely offline.
  await page.route('**/*', async route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== 'https://render.invalid') return route.abort();
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
      <meta charset="utf-8"><link rel="stylesheet" href="/lab.css">
      <style>
        body { margin:0; background:var(--lab-board); color:#f3fffc; font-family:"Segoe UI",system-ui,sans-serif }
        header { display:flex; align-items:center; gap:36px; margin:0 48px; height:112px; border-bottom:2px solid #305254 }
        strong { flex:1; font-size:46px; letter-spacing:-.025em; line-height:1.06; text-wrap:balance }
        b { font-size:33px; letter-spacing:-.045em }
        span { color:#86eac6 }
        main { height:518px; display:grid; place-items:center; background:radial-gradient(#244144 1.4px,transparent 1.6px) center/24px 24px }
        svg { width:1104px; height:450px; pointer-events:none }
        .wire-line { stroke:#67ebc4; stroke-width:3.4 }
        .symbol-path { stroke-width:3.8 }
        .part-value { fill:#ffdf93; font-weight:600 }
        .led-rays { opacity:.9; stroke:#ffdf93 }
        .part-target,.pin-target,.wire-target,.pin-letter,.probe-ring,.probe-mark,
        .scope-pin-label,.scope-pin-ring,.meter-pin-ring,.meter-pin-label { display:none }
      </style>
      <header><strong></strong><b><span>EC</span>Schema</b></header>
      <main><svg></svg></main>` });
    if (!/^\/[\w-]+\.(css|mjs)$/.test(pathname)) return route.abort();
    await route.fulfill({ body: await readFile(new URL(pathname.slice(1), assets)),
      contentType: pathname.endsWith('.css') ? 'text/css' : 'text/javascript' });
  });
  await page.goto('https://render.invalid/');
  for (const { slug } of templates) {
    for (const lang of ['id', 'en']) {
      await page.evaluate(async ({ slug, lang }) => {
        const { templateCircuit } = await import('/templates.mjs');
        const { strings } = await import('/strings.mjs');
        const { circuitBounds, viewOf } = await import('/schematic.mjs');
        const circuit = templateCircuit(slug, lang);
        const title = document.querySelector('strong');
        title.textContent = circuit.name;
        title.style.fontSize = '';
        while (title.offsetHeight > 94 && parseFloat(getComputedStyle(title).fontSize) > 30) {
          title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) - 2) + 'px';
        }
        const board = document.querySelector('svg');
        viewOf(board, circuit, { camera: circuitBounds(circuit) }, null, strings[lang], lang);
        await document.fonts.ready;
        // In the thumbnail keep nets legible even on the densest layouts.
        // Prefer a little more clearance, then omit a label if it masks a conductor.
        const ink = [];
        for (const path of board.querySelectorAll('.wire-line, .symbol-path, .terminal, .junction-dot')) {
          const matrix = path.getScreenCTM();
          const length = path.getTotalLength();
          for (let d = 0; d <= length; d += 3) ink.push(path.getPointAtLength(d).matrixTransform(matrix));
        }
        const gap = board.getScreenCTM().a * 3;
        for (const label of board.querySelectorAll('.part-label, .part-value')) {
          const box = label.getBoundingClientRect();
          const clear = offset => !ink.some(({ x, y }) => x > box.left - gap && x < box.right + gap &&
            y > box.top + offset * gap / 3 && y < box.bottom + offset * gap / 3);
          if (clear(0)) continue;
          const dy = Math.sign(Number(label.getAttribute('y'))) * 18;
          if (label.getAttribute('text-anchor') === 'middle' && clear(dy)) label.setAttribute('dy', dy);
          else label.remove();
        }
        const { x, y, width, height } = board.getBBox();
        if (!width || !height || title.offsetHeight > 94 ||
            board.querySelectorAll('[data-component]').length !== circuit.components.length ||
            board.querySelectorAll('[data-wire]').length !== circuit.wires.length) throw Error(slug);
        board.setAttribute('viewBox', [x - 6, y - 6, width + 12, height + 12].join(' '));
      }, { slug, lang });
      await savePreview(`preview-${lang}-${slug}.jpg`);
    }
  }
  console.log(`Rendered the collection cover and ${templates.length * 2} circuit previews.`);
} finally {
  await browser.close();
}
